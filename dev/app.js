const {request, call, followTheme, connect} = livepadBridge
function error(e) {
  Quasar.Notify.create({
    type: 'negative',
    message: e.message || 'LivePad request failed'
  })
}
const admin = {
  render: adminView,
  data: function () {
    return {
      padsFormDialog: {
        show: false,
        data: {
          name: null
        }
      },
      padsList: [],
      padsTable: {
        search: '',
        loading: false,
        columns: [
          {
            name: 'name',
            align: 'left',
            label: 'Pad name',
            field: 'name',
            sortable: true
          },
          {
            name: 'content',
            align: 'left',
            label: 'content',
            field: 'content',
            sortable: true
          },
          {
            name: 'updated_at',
            align: 'left',
            label: 'Updated At',
            field: 'updated_at',
            sortable: true
          },
          {name: 'id', align: 'left', label: 'ID', field: 'id', sortable: true}
        ],
        pagination: {
          sortBy: 'updated_at',
          rowsPerPage: 10,
          page: 1,
          descending: true,
          rowsNumber: 10
        }
      }
    }
  },
  watch: {
    'padsTable.search'() {
      this.getPads({pagination: {page: 1}})
    }
  },
  created() {
    this.getPads()
  },
  methods: {
    open(url) {
      return request({action: 'navigation.open_new_tab', url})
    },
    showNewPadsForm() {
      this.padsFormDialog = {show: true, data: {name: ''}}
    },
    showEditPadsForm(data) {
      this.padsFormDialog = {show: true, data: {...data}}
    },
    async savePads() {
      if (this.saving) return
      this.saving = true
      const {id, name} = this.padsFormDialog.data
      try {
        await call(id ? '/pads/' + id : '/pads', id ? 'PUT' : 'POST', {name})
        this.padsFormDialog.show = false
        await this.getPads()
      } catch (e) {
        error(e)
      } finally {
        this.saving = false
      }
    },
    async getPads({pagination = {}} = {}) {
      const table = this.padsTable
      const current = (this.current = crypto.randomUUID())
      const next = {...table.pagination, ...pagination}
      const params = new URLSearchParams({
        search: table.search,
        sortby: next.sortBy || 'updated_at',
        direction: next.descending ? 'desc' : 'asc',
        limit: next.rowsPerPage,
        offset: (next.page - 1) * next.rowsPerPage
      })
      table.loading = true
      try {
        const result = await call('/pads/paginated?' + params)
        if (this.current !== current) return
        this.padsList = result.data
        table.pagination = {...next, rowsNumber: result.total}
      } catch (e) {
        error(e)
      } finally {
        if (this.current === current) table.loading = false
      }
    },
    deletePads(id) {
      this.$q
        .dialog({
          message: 'Are you sure you want to delete this pad?',
          cancel: true
        })
        .onOk(async () => {
          await call('/pads/' + id, 'DELETE')
          await this.getPads()
        })
    },
    exportPadsCSV() {
      const cols = this.padsTable.columns
      return request({
        action: 'ui.download_csv',
        filename: 'pads_' + new Date().toISOString().slice(0, 10) + '.csv',
        columns: cols.map(c => c.label),
        rows: this.padsList.map(row => cols.map(c => row[c.field] ?? ''))
      })
    },
    dateFromNow(date) {
      const elapsed = (Date.now() - Date.parse(date)) / 1000
      if (elapsed < 45) return 'a few seconds ago'
      for (const [unit, seconds] of [
        ['year', 31536000],
        ['month', 2592000],
        ['day', 86400],
        ['hour', 3600],
        ['minute', 60]
      ]) {
        if (elapsed >= seconds || seconds === 60)
          return new Intl.RelativeTimeFormat('en').format(
            -Math.round(elapsed / seconds),
            unit
          )
      }
    }
  }
}

function editor(id) {
  const doc = LivePad.pad()
  const path = '/' + encodeURIComponent(id)
  const room = body => call('/room' + path, 'POST', body)
  let session = '',
    ack = 0,
    sequence = -1,
    revision = -1
  let edits = 0,
    saved = 0,
    queue = Promise.resolve()
  let heartbeat,
    flush,
    refresh,
    channel,
    subscriptionId,
    subscribedAt = 0
  let lastError = '',
    stopped = false
  return {
    mixins: [speech, window.livepadTeleprompter],
    render: publicView,
    data() {
      return {
        ready: false,
        saveStatus: 'loading',
        padText: '',
        MAX_CHARS: 20000,
        toggleLock: true,
        urlShow: false,
        currentUrl: new URL('/ext/livepad' + path, window.location.href).href,
        isSpeaking: false,
        isPaused: false,
        speechSupported: false,
        currentUtterance: null
      }
    },
    methods: {
      async apply(state) {
        session = state.session
        ack = state.ack
        sequence = state.sequence
        if (revision !== state.revision) {
          const snapshot = await call('/snapshot' + path)
          doc.update(snapshot.update_blob)
          this.padText = doc.value()
          revision = snapshot.revision
        }
        this.receiveTeleprompter(
          new TextEncoder().encode(JSON.stringify(state.teleprompter))
        )
        this.ready = true
        this.saveStatus = edits === saved ? 'saved' : 'unsaved'
        lastError = ''
        // The parent closes subscriptions when the socket closes. Reestablish
        // periodically as clean disconnects don't always issue an error event.
        if (channel !== state.channel || Date.now() - subscribedAt > 60000) {
          if (subscriptionId)
            await request({action: 'websocket.unsubscribe', subscriptionId})
          subscriptionId = crypto.randomUUID()
          channel = state.channel
          await request({
            action: 'websocket.subscribe',
            itemId: channel,
            subscriptionId
          })
          subscribedAt = Date.now()
        }
      },
      sendFrame(frame, final = false) {
        // Serialize joins, merges and commands. An uncertain result requires a
        // new handshake and the server's acknowledgement before any next write.
        queue = queue
          .then(async () => {
            if (stopped) return
            if (!this.teleprompterConnected)
              await this.apply(await room({action: 'join', session}))
            const dirty = edits
            if (dirty !== saved) {
              const [route, body] = LivePad.translate(
                doc.frame(),
                session,
                ack + 1,
                final
              )
              const state = await call('/' + route + path, 'POST', body)
              if (state.ack !== ack + 1)
                throw new Error('Update was not acknowledged.')
              saved = dirty
              await this.apply(state)
            }
            if (frame) {
              const [, body] = LivePad.translate(frame, session, ack + 1)
              await this.apply(await room(body))
            }
          })
          .catch(e => {
            this.disconnectTeleprompter()
            this.saveStatus = edits === saved ? 'reconnecting' : 'unsaved'
            if (lastError !== e.message) error(e)
            lastError = e.message
          })
        return queue
      },
      onLocalInput(event) {
        const value = event.target.value
        if (value.length > this.MAX_CHARS || !this.ready || this.toggleLock) {
          event.target.value = this.padText
          return
        }
        doc.replace(value)
        this.padText = value
        this.saveStatus = 'unsaved'
        edits++
        clearTimeout(flush)
        flush = setTimeout(() => this.sendFrame(), 100)
      },
      receiveHint({data}) {
        if (
          data?.type !== 'lnbits-extension:event' ||
          data.subscriptionId !== subscriptionId
        )
          return
        if (data.event === 'websocket.error') subscribedAt = 0
        // Peers can publish to the channel. Never accept peer state or a
        // cursor from it. Re-read from the authority, with a bounded rate.
        if (
          data.event === 'websocket.message' &&
          Number.isSafeInteger(data.data?.sequence) &&
          data.data.sequence > sequence &&
          !refresh
        ) {
          refresh = setTimeout(() => {
            this.sendFrame(Uint8Array.of(2)).finally(() => {
              refresh = null
            })
          }, 120)
        }
      },
      visibility() {
        if (document.hidden && edits !== saved) this.sendFrame(null, true)
      },
      close() {
        stopped = true
        clearInterval(heartbeat)
        clearTimeout(flush)
        clearTimeout(refresh)
        this.hardStopSpeech()
        // A closing iframe cannot guarantee delivery through its parent.
        // Expire disconnected sessions on the server instead of sending a
        // request which may be cut off partway through its body.
      }
    },
    async mounted() {
      this.initSpeech()
      const port = await connect()
      port.addEventListener('message', this.receiveHint)
      window.addEventListener('pagehide', this.close)
      window.addEventListener('pageshow', event => {
        if (event.persisted && stopped) {
          stopped = false
          subscribedAt = 0
          this.disconnectTeleprompter()
          this.sendFrame()
          heartbeat = setInterval(() => this.sendFrame(Uint8Array.of(2)), 5000)
        }
      })
      window.addEventListener('beforeunload', event => {
        if (edits !== saved) {
          event.preventDefault()
          event.returnValue = true
        }
      })
      document.addEventListener('visibilitychange', this.visibility)
      await this.sendFrame()
      heartbeat = setInterval(() => this.sendFrame(Uint8Array.of(2)), 5000)
    }
  }
}
async function start() {
  const context = await request({action: 'context'})
  const view = context.public ? editor(context.routeParams.pads_id) : admin
  document
    .querySelector('#livepad')
    .classList.add(context.public ? 'public' : 'admin')
  const app = Vue.createApp(view)
  app.use(Quasar, {
    plugins: {
      Notify: Quasar.Notify,
      Dialog: Quasar.Dialog,
      AppFullscreen: Quasar.AppFullscreen
    }
  })
  app.component('qrcode-vue', QrcodeVue.default)
  app.config.errorHandler = error
  await followTheme()
  app.mount('#livepad')
}
start().catch(e => {
  document.querySelector('#livepad').textContent = e.message
})
