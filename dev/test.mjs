import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {createRequire} from 'node:module'

const {BASE_URL: base, ADMIN_TOKEN: owner, LNBITS_CORE_PATH: core} = process.env
assert.ok(base.startsWith('http://127.0.0.1:'))
const endpoint = '/api/v1/ext/livepad'
async function http(
  path,
  method = 'GET',
  body,
  token = owner,
  key = null,
  expected = 200
) {
  const res = await fetch(base + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? {Authorization: 'Bearer ' + token} : {}),
      ...(key ? {'X-Api-Key': key} : {})
    },
    body: JSON.stringify(body)
  })
  const raw = await res.text()
  assert.ok(
    expected === 200 ? res.ok : res.status === expected,
    method + ' ' + path + ' ' + res.status
  )
  return raw ? JSON.parse(raw) : null
}
const call = (path, method, body, token, expected) =>
  http(endpoint + path, method, body, token, null, expected)
const password = randomUUID()
await http('/users/api/v1/user', 'POST', {
  username: 'visitor',
  password,
  password_repeat: password
})
const {access_token: visitor} = await http(
  '/api/v1/auth',
  'POST',
  {username: 'visitor', password},
  null
)
await http('/api/v1/extension/livepad/enable', 'PUT', undefined, visitor)
import * as Y from 'yjs'
import {build} from 'esbuild'
import jsQR from 'jsqr'
const title = 'Episode one'
const content =
  'Welcome to the studio.\n\nOn today’s show we will explore how to share scripts and keep our readers in sync across several screens.\n\nA second reader can adjust the speed, pause, or jump back to the beginning.'
const original = Boolean(process.env.CHAOSPAD_SOURCE)
function encode(text) {
  const doc = new Y.Doc()
  doc.getText('content').insert(0, text)
  return Y.encodeStateAsUpdate(doc)
}
function decode(blob) {
  const doc = new Y.Doc()
  Y.applyUpdate(doc, Buffer.from(blob, 'base64'))
  return doc.getText('content').toString()
}
const blob = text => Buffer.from(encode(text)).toString('base64')
const create = name => call('/pads', 'POST', {name})
const {id} = await create(title)
const pads = '/pads/' + id
const room = (action, state = {}, counter, expected, pad = id) =>
  call(
    '/room/' + pad,
    'POST',
    {action, session: state.session, counter},
    null,
    expected
  )
const read = (pad = id) => call('/snapshot/' + pad, 'GET', undefined, null)
const write = (state, text, counter, expected, pad = id) =>
  call(
    '/snapshot/' + pad,
    'POST',
    {session: state.session, counter, update_blob: blob(text), final: true},
    null,
    expected
  )
const rawWrite = (url, text) =>
  fetch(base + url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/octet-stream',
      'x-final': '1',
      'x-char-count': String(text.length)
    },
    body: encode(text)
  })
assert.equal((await read()).exists, false)
const writer = await room('join')
const persisted = await write(writer, content, 1)
assert.ok(persisted.final && persisted.ok)
assert.equal(decode((await read()).update_blob), content)
await room('leave', writer)
console.log('Verified guest snapshot roundtrip')
let legacyId, legacyModule
if (original) {
  legacyId = (await http('/chaospad/api/v1/pads', 'POST', {name: title})).id
  const path = '/chaospad/api/v1/snapshot/' + legacyId
  assert.equal((await rawWrite(path, content)).status, 201)
  assert.equal(decode((await http(path)).update_blob), content)
  legacyModule = (
    await build({
      entryPoints: ['node_modules/yjs/dist/yjs.mjs'],
      bundle: true,
      format: 'esm',
      write: false
    })
  ).outputFiles[0].text
}
await protocol()
const {chromium} = createRequire(core + '/package.json')('playwright')
const browser = await chromium.launch()
try {
  for (const [width, height] of [
    [1440, 960],
    [390, 844]
  ]) {
    for (const dark of [false, true]) {
      for (const legacy of original ? [true, false] : [false]) {
        const context = await browser.newContext({
          viewport: {width, height},
          timezoneId: 'UTC'
        })
        const page = await context.newPage()
        page.setDefaultTimeout(15000)
        const errors = []
        page.on('pageerror', e => errors.push(e.message.slice(0, 100)))
        page.on('console', m => {
          if (m.type() === 'error' || /content security policy/i.test(m.text()))
            errors.push(m.text().slice(0, 90))
        })
        await page.addInitScript(() => {
          if (window === window.top && location.protocol === 'http:')
            localStorage.setItem('lnbits.disclaimerShown', 'true')
        })
        await context.addCookies([
          {name: 'cookie_access_token', value: owner, url: base},
          {name: 'is_lnbits_user_authorized', value: 'true', url: base}
        ])
        const name = [
          legacy ? 'original' : 'livepad',
          width,
          dark ? 'dark' : 'light'
        ].join('-')
        const snap = async suffix => {
          await page.waitForTimeout(500)
          await page.screenshot({
            path: 'dist/' + name + '-' + suffix + '.png'
          })
        }
        const ui = legacy
          ? page
          : page.frameLocator('iframe.wasm-extension-frame')
        const button = (name, target = ui) =>
          target.getByRole('button', {name, exact: true})
        if (legacy)
          await context.route('https://esm.sh/yjs@13.6.18', route =>
            route.fulfill({
              contentType: 'application/javascript',
              headers: {'access-control-allow-origin': '*'},
              body: legacyModule
            })
          )
        try {
          await page.goto(
            base + (legacy ? '/chaospad/' : '/ext/livepad') + '?dark=' + dark
          )
          await ui
            .locator(dark ? 'body.body--dark' : 'body.body--light')
            .waitFor()
          await ui.getByText(title, {exact: true}).waitFor()
          await snap('pads')
          await button('New Pad').click()
          await ui.getByText('Pad name', {exact: true}).last().waitFor()
          await ui.locator('.q-dialog input').fill('Episode two')
          await snap('form')
          if (!legacy && width === 1440 && !dark) {
            await button('Create', ui.locator('.q-dialog')).click()
            const row = label => ui.locator('tbody tr').filter({hasText: label})
            await row('Episode two')
              .locator('button')
              .filter({hasText: 'edit'})
              .click()
            await ui.locator('.q-dialog input').fill('Episode three')
            await button('Update').click()
            await row('Episode three').waitFor()
            await ui.locator('#padsCard input').first().fill('three')
            await row(title).waitFor({state: 'hidden'})
            await ui.locator('button').filter({hasText: 'CSV'}).click()
            await page.getByText('Download CSV?', {exact: true}).waitFor()
            const pending = page.waitForEvent('download')
            await button('OK', page.locator('.q-dialog')).click()
            assert.ok((await pending).suggestedFilename().endsWith('.csv'))
            await row('Episode three')
              .locator('button')
              .filter({hasText: 'cancel'})
              .click()
            await button('OK', ui.locator('.q-dialog')).click()
            await row('Episode three').waitFor({state: 'hidden'})
            await ui.locator('#padsCard input').first().fill('')
            await row(title).waitFor()
          } else await button('Cancel', ui.locator('.q-dialog')).click()
          await ui.getByText('API info', {exact: true}).click()
          await ui.getByText('Swagger API', {exact: true}).waitFor()
          await context.clearCookies()
          await page.goto(
            base +
              (legacy ? '/chaospad/' + legacyId : '/ext/livepad/' + id) +
              '?dark=' +
              dark
          )
          const textarea = ui.locator('textarea.pad-textarea')
          await textarea.waitFor()
          await ui
            .locator('.pad-meta button:not([disabled])')
            .filter({hasText: 'Teleprompter'})
            .waitFor()
          assert.equal(await textarea.inputValue(), content)
          assert.equal(await textarea.isEditable(), false)
          await snap('pad')
          await ui.locator('button').filter({hasText: 'Teleprompter'}).click()
          await ui.locator('.teleprompter-script').waitFor()
          await snap('reader')
          await button('Cancel', ui.locator('.teleprompter-controls')).click()
          await ui.locator('.teleprompter-screen').waitFor({state: 'hidden'})
          await ui.locator('button').filter({hasText: 'qr_code_2'}).click()
          await ui.locator('.q-dialog canvas,.q-dialog svg').first().waitFor()
          if (!legacy) {
            const [rgba, w, h] = await ui
              .locator('.q-dialog canvas')
              .evaluate(c => [
                Array.from(
                  c.getContext('2d').getImageData(0, 0, c.width, c.height).data
                ),
                c.width,
                c.height
              ])
            assert.equal(
              jsQR(Uint8ClampedArray.from(rgba), w, h)?.data,
              base + '/ext/livepad/' + id
            )
            assert.deepEqual(errors, [])
          }
          console.log('Verified', name)
        } catch (e) {
          await snap('failure')
          console.error(
            'Failed',
            name,
            errors,
            legacy
              ? 'source'
              : await ui.locator('.q-notification').allTextContents()
          )
          throw e
        } finally {
          await page.waitForTimeout(550)
          await context.close()
        }
      }
    }
  }
  await collaboration()
} finally {
  await browser.close()
}
async function protocol() {
  const receive = (ws, type = 'message') =>
    new Promise((resolve, reject) => {
      const timeout = setTimeout(
        () => reject(new Error('WebSocket ' + type + ' timeout')),
        5000
      )
      ws.addEventListener(
        type,
        e => {
          clearTimeout(timeout)
          resolve(e)
        },
        {once: true}
      )
    })
  const socket = path => {
    const ws = new WebSocket(base.replace('http:', 'ws:') + path)
    ws.binaryType = 'arraybuffer'
    return ws
  }
  if (original) {
    const first = socket('/chaospad/ws/' + legacyId)
    assert.equal(new Uint8Array((await receive(first)).data)[0], 3)
    const second = socket('/chaospad/ws/' + legacyId)
    assert.equal(new Uint8Array((await receive(second)).data)[0], 3)
    const update = Uint8Array.of(1, ...encode('sample'))
    first.send(Uint8Array.of(2))
    first.send(update)
    assert.deepEqual(new Uint8Array((await receive(second)).data), update)
    first.send(Uint8Array.of(3, ...new TextEncoder().encode('open')))
    const result = new Uint8Array((await receive(second)).data)
    assert.equal(result[0], 3)
    assert.equal(
      JSON.parse(new TextDecoder().decode(result.subarray(1))).active,
      true
    )
    first.close()
    second.close()
    console.log('Verified original binary Yjs, ping and playback frames')
  }
  assert.equal(
    (await rawWrite(endpoint + '/snapshot/' + id, content)).status,
    400
  )
  const updated = await read()
  assert.equal(updated.revision, 1)
  assert.deepEqual(Object.keys(updated).sort(), [
    'exists',
    'name',
    'revision',
    'update_blob'
  ])
  assert.equal((await call(pads)).name, title)
  await call(pads, 'GET', undefined, visitor, 404)
  await call(pads, 'PUT', {name: 'wrong'}, visitor, 404)
  await call(pads, 'DELETE', undefined, visitor, 404)
  assert.equal(
    (await call('/pads/paginated', 'GET', undefined, visitor)).total,
    0
  )
  await call('/pads', 'POST', {name: '   '}, owner, 400)
  assert.equal((await call('/pads/paginated?limit=1&search=episode')).total, 1)
  assert.equal((await call('/pads/paginated?limit=1&search=absent')).total, 0)
  console.log('Verified ownership, filtering and raw HTTP client limitation')
  const other = await create('Temporary')
  const temporary = '/pads/' + other.id
  assert.equal(
    (await call(temporary, 'PUT', {name: 'Renamed'})).name,
    'Renamed'
  )
  const join = () => room('join', {}, undefined, 200, other.id)
  const a = await join(),
    b = await join()
  const send = (state, text, num, expected) =>
    write(state, text, num, expected, other.id)
  assert.equal(a.channel, b.channel)
  assert.notEqual(a.session, b.session)
  await write(a, 'cross-pad', 1, 403)
  await send(a, 'gap', 2, 409)
  await send(a, 'a'.repeat(20001), 1, 413)
  assert.equal((await read(other.id)).revision, 0)
  const ws = socket('/api/v1/ext/ws/livepad/' + a.channel)
  await receive(ws, 'open')
  const hint = receive(ws)
  await Promise.all([send(a, 'one', 1), send(b, 'two', 1)])
  assert.deepEqual(Object.keys(JSON.parse((await hint).data)), ['sequence'])
  const merged = await read(other.id)
  assert.equal(merged.revision, 2)
  assert.ok(['onetwo', 'twoone'].includes(decode(merged.update_blob)))
  assert.equal((await send(a, 'duplicate', 1)).revision, 2)
  assert.equal((await room('join', a, undefined, 200, other.id)).ack, 1)
  await room('open', a, 2, 200, other.id)
  const fast = await room('faster', a, 3, 200, other.id)
  assert.equal(fast.teleprompter.speed, 160)
  assert.equal(
    (await room('faster', a, 3, 200, other.id)).teleprompter.speed,
    160
  )
  const active = await join()
  assert.equal(active.teleprompter.active, true)
  const seats = [a, b, active]
  for (let n = 0; n < 6; n++) seats.push(await join())
  const race = await Promise.allSettled([join(), join()])
  assert.equal(race.filter(r => r.status === 'fulfilled').length, 1)
  seats.push(race.find(r => r.status === 'fulfilled').value)
  await room('join', {}, undefined, 409, other.id)
  ws.send('a'.repeat(8193))
  assert.equal((await receive(ws, 'close')).code, 1009)
  for (const seat of seats) await room('leave', seat, undefined, 200, other.id)
  const clean = await join()
  assert.equal(clean.teleprompter.active, false)
  assert.notEqual(clean.channel, a.channel)
  await send(a, 'expired', 2, 403)
  await send(clean, 'x'.repeat(19994), 1)
  assert.equal(decode((await read(other.id)).update_blob).length, 20000)
  await send(clean, 'a', 2, 413)
  await call(temporary, 'DELETE')
  await call('/snapshot/' + other.id, 'GET', undefined, null, 403)
  console.log(
    'Verified admitted peers, 8192-byte hint limit, ordering, duplicate commands, concurrent Yjs merges, 20000-char boundary, deletion and recovery'
  )
}
async function collaboration() {
  const {id: secondPad} = await create('Two devices')
  const url = base + '/ext/livepad/' + secondPad
  const peers = await Promise.all(
    [false, true].map(async mobile => {
      const context = await browser.newContext(
        mobile
          ? {
              viewport: {width: 390, height: 844},
              hasTouch: true,
              isMobile: true,
              userAgent:
                'Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36'
            }
          : {viewport: {width: 1400, height: 940}}
      )
      const page = await context.newPage()
      page.setDefaultTimeout(9000)
      const errors = []
      page.on('pageerror', e => errors.push(e.name))
      page.on('console', m => {
        if (/content security policy|uncaught/i.test(m.text()))
          errors.push('CSP or JavaScript error')
      })
      await page.goto(url)
      const ui = page.frameLocator('iframe.wasm-extension-frame')
      const textarea = ui.locator('textarea')
      const saved = ui.locator('.save-status.saved')
      const button = name => ui.getByRole('button', {name, exact: true})
      await saved.waitFor()
      await ui.locator('button').filter({hasText: 'lock'}).click()
      return {context, page, errors, ui, textarea, saved, button}
    })
  )
  const [a, b] = peers
  try {
    async function eventually(test) {
      for (let i = 0; i < 80; i++) {
        if (await test()) return
        await a.page.waitForTimeout(125)
      }
      throw new Error('Editors failed to converge')
    }
    await Promise.all([a.textarea.fill('reader '), b.textarea.fill('editor ')])
    await eventually(async () => {
      const text = await a.textarea.inputValue()
      return (
        text.includes('reader') &&
        text.includes('editor') &&
        text === (await b.textarea.inputValue())
      )
    })
    await a.textarea.fill(content)
    await eventually(async () => (await b.textarea.inputValue()) === content)
    await a.ui.locator('button').filter({hasText: 'Teleprompter'}).click()
    await b.button('Play').click()
    await a.button('Pause').click()
    await b.button('Play').waitFor()
    await a.button('Faster').click()
    await b.ui.getByText('160 wpm').waitFor()
    await a.ui.locator('.q-btn-dropdown').click()
    await a.ui.getByText('Horizontal', {exact: true}).click()
    await a.ui.locator('.teleprompter-viewport--horizontal').waitFor()
    await b.ui.locator('.teleprompter-viewport--off').waitFor()
    const full = a.button('Fullscreen')
    if (await full.isEnabled()) {
      await full.click()
      await a.button('Exit fullscreen').click()
    }
    await b.ui.locator('.teleprompter-viewport').tap()
    await a.button('Restart').click()
    await b.ui.locator('button[aria-label=Pause]').waitFor({state: 'attached'})
    await b.page.reload()
    await b.ui.locator('.teleprompter-viewport').tap()
    await b.ui.locator('button[aria-label=Pause]').waitFor({state: 'attached'})
    await b.ui.getByText('160 wpm').waitFor()
    await b.ui.locator('.teleprompter-screen--controls-hidden').waitFor()
    await b.ui.locator('.teleprompter-viewport').tap()
    await b.button('Cancel').click()
    await a.ui.locator('.teleprompter-screen').waitFor({state: 'hidden'})
    await b.ui.locator('.teleprompter-screen').waitFor({state: 'hidden'})
    // Lose the response after a real commit and then reconnect.
    let dropped = false
    await a.context.route('**/api/v1/ext/livepad/snapshot/**', async route => {
      if (!dropped && route.request().method() === 'POST') {
        const answer = await route.fetch()
        assert.ok(answer.ok())
        dropped = true
        return route.abort()
      }
      return route.continue()
    })
    await a.textarea.fill('offline change 🥳')
    await eventually(() => dropped)
    await a.saved.waitFor()
    await eventually(
      async () => (await b.textarea.inputValue()) === 'offline change 🥳'
    )
    const snapshot = await read(secondPad)
    assert.equal(decode(snapshot.update_blob), 'offline change 🥳')
    assert.deepEqual([...a.errors, ...b.errors], [])
    console.log(
      'Verified simultaneous browser edits, shared controls, mobile hiding, mirror isolation, fullscreen where available, reconnect and lost response'
    )
  } catch (e) {
    await Promise.all(
      peers.map(({page}, i) =>
        page.screenshot({path: 'dist/editor-' + i + '.png'})
      )
    )
    throw e
  } finally {
    await Promise.all(peers.map(({context}) => context.close()))
    await call('/pads/' + secondPad, 'DELETE')
  }
}
