const speech = {
  methods: {
    initSpeech() {
      if (typeof window === 'undefined') return
      if (!('speechSynthesis' in window)) return
      this.speechSupported = true
    },

    chunkText(text) {
      const maxLen = 200
      const chunks = []
      const sentences = text.split('.')

      for (let sentence of sentences) {
        sentence = sentence.trim()
        if (!sentence) continue

        let para = sentence + '.'

        while (para.length > maxLen) {
          let idx = para.lastIndexOf(' ', maxLen)
          if (idx <= 0) idx = maxLen
          chunks.push(para.slice(0, idx))
          para = para.slice(idx).trim()
        }
        if (para.length) chunks.push(para)
      }
      return chunks
    },

    startSpeech() {
      if (!this.speechSupported || !this.padText || !this.padText.trim()) return

      const synth = window.speechSynthesis
      if (!synth) return

      synth.cancel()
      this.isSpeaking = false
      this.isPaused = false
      this.currentUtterance = null

      const text = this.padText.trim()
      const chunks = this.chunkText(text)
      if (!chunks.length) return

      const voices = synth.getVoices() || []
      let voice = voices.find(
        v => v.lang && v.lang.toLowerCase().startsWith('en-gb')
      )
      if (!voice)
        voice = voices.find(
          v => v.lang && v.lang.toLowerCase().startsWith('en')
        )

      this.isSpeaking = true
      this.isPaused = false

      let idx = 0

      const speakNext = () => {
        if (!this.isSpeaking || this.isPaused) return

        const utter = new SpeechSynthesisUtterance(chunks[idx])

        if (voice) {
          utter.voice = voice
          if (voice.lang) utter.lang = voice.lang
        } else {
          utter.lang = 'en-GB'
        }

        utter.onend = () => {
          if (!this.isSpeaking || this.isPaused) return

          idx++
          if (idx < chunks.length) {
            speakNext()
          } else {
            this.isSpeaking = false
            this.currentUtterance = null
          }
        }

        utter.onerror = () => {
          this.isSpeaking = false
          this.currentUtterance = null
        }

        this.currentUtterance = utter
        synth.speak(utter)
      }

      speakNext()
    },

    hardStopSpeech() {
      if (!this.speechSupported) return
      const synth = window.speechSynthesis
      if (!synth) return
      synth.cancel()
      this.isSpeaking = false
      this.isPaused = false
      this.currentUtterance = null
    },

    toggleSpeech() {
      if (!this.speechSupported || !this.padText) return
      const synth = window.speechSynthesis
      if (!synth) return

      // If currently speaking (not paused) → PAUSE (actually stop playback)
      if (this.isSpeaking && !this.isPaused) {
        // We *could* call synth.pause(), but Firefox can misbehave with resume,
        // so just hard-stop here and treat next click as "start again".
        this.hardStopSpeech()
        this.isPaused = true // just for icon/label logic
        return
      }

      // If we were "paused" (after user hit pause) → start again from the top
      if (this.isSpeaking && this.isPaused) {
        // Ensure any leftover speech queue is cleared
        this.hardStopSpeech()
        this.isPaused = false
        this.startSpeech()
        return
      }

      // Not speaking at all → start fresh
      this.startSpeech()
    }
  }
}
