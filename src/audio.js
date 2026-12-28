// Original synthesis. The audio clock only starts after a user gesture.
export class Audio {
  constructor(prefs) {
    this.p = prefs
    this.next = 0
    this.beat = 0
  }
  unlock() {
    if (!window.AudioContext) return
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext())
      this.master = c.createGain()
      this.master.connect(c.destination)
      this.fx = c.createGain()
      this.fx.connect(this.master)
      this.music = c.createGain()
      this.music.connect(this.master)
      this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
      const a = this.noise.getChannelData(0)
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
      this.level()
    }
    if (this.ctx.state === 'suspended') this.ctx.resume()
  }
  level() {
    if (!this.ctx) return
    for (const k of ['master', 'music', 'fx'])
      this[k].gain.setTargetAtTime(
        this.p.muted ? 0 : this.p[k] / 100,
        this.ctx.currentTime,
        0.025,
      )
  }
  tone(hz, end, len, vol, kind = 'sine', out = this.fx, delay = 0) {
    const c = this.ctx
    if (!c || this.p.muted) return
    const time = c.currentTime + delay,
      gain = c.createGain()
    let source, tune
    if (kind === 'noise') {
      source = c.createBufferSource()
      source.buffer = this.noise
      const filter = c.createBiquadFilter()
      filter.type = 'bandpass'
      source.connect(filter)
      filter.connect(gain)
      tune = filter.frequency
    } else {
      source = c.createOscillator()
      source.type = kind
      source.connect(gain)
      tune = source.frequency
    }
    tune.setValueAtTime(hz, time)
    tune.exponentialRampToValueAtTime(end, time + len)
    gain.gain.setValueAtTime(0, time)
    gain.gain.linearRampToValueAtTime(vol, time + Math.min(0.04, len * 0.18))
    gain.gain.exponentialRampToValueAtTime(0.0001, time + len)
    gain.connect(out)
    source.start(time)
    source.stop(time + len)
  }
  event(id) {
    const cues = {
      step: [350, 110, 0.12, 0.17, 'noise'],
      land: [180, 60, 0.23, 0.4, 'noise'],
      jump: [190, 430, 0.2, 0.12],
      use: [640, 960, 0.2, 0.12],
      page: [2600, 450, 0.46, 0.19, 'noise'],
      arrival: [82, 35, 4, 0.32, 'triangle'],
      alarm: [170, 720, 0.7, 0.22, 'triangle'],
      caught: [120, 42, 0.8, 0.38],
      impact: [108, 25, 1.9, 0.7],
      mages: [320, 1560, 2.9, 0.35],
      water: [760, 145, 1.7, 0.6, 'noise'],
      river: [460, 130, 1.5, 0.46, 'noise'],
      crush: [55, 40, 1.7, 0.3, 'triangle'],
    }
    if (cues[id]) this.tone(...cues[id])
    if (id === 'impact') this.tone(1150, 45, 1.6, 0.9, 'noise')
  }
  update(mode, w) {
    if (!this.ctx || this.ctx.currentTime < this.next || this.p.muted) return
    const play = mode === 'play'
    const s = play ? w.stage : -1,
      cut = play ? w.cut : ''
    if (
      !['home', 'books', 'play'].includes(mode) ||
      ['crush', 'end', 'caught'].includes(cut) ||
      s === 11
    )
      return
    const dark = s >= 6 || cut === 'arrival'
    const n = this.beat++
    const seq = dark
      ? [40, 60, 42, 40, 80, 42, 60, 45]
      : s < 0
        ? [110, 165, 220, 330, 247, 165, 147, 220]
        : [196, 247, 392, 294, 220, 330, 370, 247]
    const hz =
      seq[n % 8] * (mode === 'books' ? 1.5 : s === 3 || s === 4 ? 0.75 : 1)
    this.next = this.ctx.currentTime + (dark ? 0.51 : 0.79)
    this.tone(hz, hz, 2.6, 0.19, dark ? 'triangle' : 'sine', this.music)
    if (n % 4 === 0) this.tone(hz / 2, hz / 2, 3.7, 0.16, 'sine', this.music)
    if (!play) return
    if (dark) {
      this.tone(2100, 290, 0.22, 0.08, 'noise')
      if (n % 4 === 0) this.tone(80, 34, 0.7, 0.34)
    } else if (!w.room) {
      this.tone(430, 180, 1.5, 0.05, 'noise')
      if (n % 6 === 0) this.tone(1500, 2910, 0.21, 0.04)
    }
    if (s === 5 || s === 9 || s === 10) this.tone(890, 540, 1, 0.12, 'noise')
  }
}
