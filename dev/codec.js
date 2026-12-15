import {Doc, applyUpdate, encodeStateAsUpdate} from 'yjs'

function toBase64(bytes) {
  let binary = ''
  for (let i = 0; i < bytes.length; i += 8192)
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192))
  return btoa(binary)
}

// Adapt ChaosPad's three frame types to the LNbits JSON request bridge.
export function translate(frame, session, counter, final = false) {
  switch (frame[0]) {
    case 1:
      return [
        'snapshot',
        {session, counter, final, update_blob: toBase64(frame.subarray(1))}
      ]
    case 2:
      return ['room', {session, action: 'ping'}]
    case 3: {
      const action = new TextDecoder().decode(frame.subarray(1))
      if (
        ![
          'sync',
          'open',
          'play',
          'pause',
          'faster',
          'slower',
          'restart',
          'cancel'
        ].includes(action)
      )
        throw new Error('Invalid teleprompter command')
      return ['room', {session, action, counter}]
    }
    default:
      throw new Error('Unknown frame type')
  }
}

export function pad() {
  const doc = new Doc()
  const text = doc.getText('content')
  return {
    value: () => text.toString(),
    update(encoded) {
      if (encoded)
        applyUpdate(
          doc,
          Uint8Array.from(atob(encoded), c => c.charCodeAt(0))
        )
    },
    frame() {
      const update = encodeStateAsUpdate(doc)
      const frame = new Uint8Array(update.length + 1)
      frame[0] = 1
      frame.set(update, 1)
      return frame
    },
    // Preserve unchanged ranges so concurrent changes merge by Yjs identity.
    replace(value) {
      const prev = text.toString()
      if (value === prev) return
      let start = 0,
        suffix = 0
      const end = Math.min(prev.length, value.length)
      while (start < end && value[start] === prev[start]) start++
      if (start > 0 && /[\ud800-\udbff]/.test(prev[start - 1])) start--
      while (
        suffix < end - start &&
        value[value.length - 1 - suffix] === prev[prev.length - 1 - suffix]
      )
        suffix++
      if (suffix > 0 && /[\udc00-\udfff]/.test(prev[prev.length - suffix]))
        suffix--
      doc.transact(() => {
        const remove = prev.length - start - suffix
        if (remove) text.delete(start, remove)
        const insert = value.slice(start, value.length - suffix)
        if (insert) text.insert(start, insert)
      })
    }
  }
}
