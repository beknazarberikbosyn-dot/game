import { clips } from './clips.js'
const levels = {
  tread: 0.94,
  step: 0.23,
  foot: 0.075,
  land: 0.36,
  jump: 0.22,
  page: 0.28,
  use: 0.17,
  jar: 0.38,
  chip: 0.085,
  break: 0.58,
  impact: 0.94,
  rumble: 0.46,
  alarm: 0.45,
  servo: 0.27,
  caught: 0.49,
  water: 0.59,
  bucket: 0.48,
  river: 0.34,
  arrival: 0.52,
  hatch: 0.5,
  roots: 0.34,
  mages: 0.38,
  letter: 0.31,
  crush: 0.29,
  murmur: 0.2,
  flock: 0.3,
  farewell: 0.24,
}
// Recorded effects with procedural fallback. The audio clock only starts after a user gesture.
export function spatial(x, listener) {
  const distance = x - listener
  return {
    pan: Math.max(-1, Math.min(1, distance / 360)),
    volume: 1 / (1 + (distance / 173) ** 2),
  }
}
export class Audio {
  constructor(prefs) {
    this.p = prefs
    this.next = 0
    this.beat = 0
    this.ambient = 0
    this.ear = 0
    this.voices = 0
    this.loops = new Map()
    this.variants = { step: 0, foot: 1, tread: 0, murmur: 0 }
  }
  unlock() {
    if (!window.AudioContext) return
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext())
      this.master = c.createGain()
      const compressor = c.createDynamicsCompressor()
      this.master.connect(compressor)
      compressor.connect(c.destination)
      this.fx = c.createGain()
      this.fx.connect(this.master)
      this.music = c.createGain()
      this.music.connect(this.master)
      this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
      const a = this.noise.getChannelData(0)
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
      this.level()
      this.ready = this.loadBank()
    }
    if (this.ctx.state === 'suspended') this.ctx.resume()
  }
  // Frames stop in a hidden tab, so looping recordings have to be held as well.
  hold(hidden) {
    if (this.ctx) hidden ? this.ctx.suspend() : this.ctx.resume()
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
  tone(hz, end, len, vol, kind = 'sine', out = this.fx, delay = 0, pan = 0) {
    const c = this.ctx
    if (!c || this.p.muted || this.voices >= 52 || vol < 0.001) return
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
    if (pan && c.createStereoPanner) {
      const stereo = c.createStereoPanner()
      stereo.pan.value = pan
      gain.connect(stereo)
      stereo.connect(out)
    } else gain.connect(out)
    this.voices++
    source.onended = () => {
      this.voices--
    }
    source.start(time)
    source.stop(time + len)
  }
  async loadBank() {
    try {
      const response = await fetch(window.gameAudio || 'assets/game.mp3')
      if (!response.ok) throw Error(response.status)
      this.bank = await this.ctx.decodeAudioData(await response.arrayBuffer())
    } catch (error) {
      console.warn('GAME audio fallback', error)
    }
  }
  sample(key, volume, pan = 0, loop = false) {
    const c = this.ctx
    const [offset, duration] = clips[key]
    const source = c.createBufferSource(),
      gain = c.createGain()
    source.buffer = this.bank
    source.connect(gain)
    const stereo = c.createStereoPanner()
    stereo.pan.value = pan
    gain.connect(stereo)
    stereo.connect(this.fx)
    gain.gain.value = volume
    if (loop) {
      source.loop = true
      source.loopStart = offset
      source.loopEnd = offset + duration
      source.start(0, offset)
    } else {
      source.playbackRate.value = 1 + (Math.random() - 0.5) * 0.07
      this.voices++
      source.onended = () => this.voices--
      source.start(0, offset, duration)
    }
    return { source, gain, stereo }
  }
  landscape(w) {
    const levels = {}
    if (w && !w.inside && w.stage < 11 && !['end', 'crush'].includes(w.cut)) {
      const underwater = w.cut === 'river' && w.elapsed >= 6 && w.elapsed < 11
      if (underwater) levels.depth = [0.63, 0]
      else {
        if (w.stage < 6 && w.cut !== 'arrival') levels.village = [0.45, 0]
        if (w.stage >= 7) levels.ruins = [0.42, 0]
        // The crowd is loudest at the pier and falls silent as the pier breaks.
        const crowd = w.crowd.list.filter(
          (a) => a.active && Math.abs(a.x - this.ear) < 330,
        ).length
        if (crowd > 1) levels.panic = [Math.min(0.3, 0.04 + crowd * 0.012), 0]
        if (w.stage === 6 || w.cut === 'arrival') {
          const ships = w.fleet.ships
          const near = ships.reduce((a, b) =>
            Math.abs(a.x - this.ear) < Math.abs(b.x - this.ear) ? a : b,
          )
          const { volume, pan } = spatial(near.x, this.ear)
          levels.engines = [0.16 + 0.32 * volume, pan]
        }
        const river = spatial(
          w.stage >= 7 ? Math.min(3300, Math.max(2300, this.ear)) : 1634,
          this.ear,
        )
        if (river.volume > 0.13) levels.brook = [river.volume * 0.4, river.pan]
      }
    }
    const now = this.ctx.currentTime
    for (const [key, track] of this.loops) {
      if (levels[key]) continue
      track.gain.gain.setTargetAtTime(0, now, 0.07)
      track.source.stop(now + 0.4)
      this.loops.delete(key)
    }
    for (const [key, [volume, pan]] of Object.entries(levels)) {
      if (!this.loops.has(key))
        this.loops.set(key, this.sample(key, 0, pan, true))
      const track = this.loops.get(key)
      track.gain.gain.setTargetAtTime(volume, now, 0.13)
      track.stereo.pan.setTargetAtTime(pan, now, 0.09)
    }
  }
  event(id, source) {
    const { pan, volume } = spatial(source?.x ?? this.ear, this.ear)
    if (volume < 0.025) return
    if (this.bank && Object.hasOwn(levels, id)) {
      if (this.p.muted || this.voices >= 52) return
      let key = { letter: 'page', crush: 'rumble' }[id] ?? id
      if (id in this.variants)
        key = (id === 'foot' ? 'step' : id) + (this.variants[id]++ % 4)
      this.sample(
        key,
        volume * levels[id] * Math.min(source?.k ?? 1, 1.25),
        pan,
      )
      return
    }
    const note = (a, b, len, vol, type, offset = 0) =>
      this.tone(a, b, len, vol * volume, type, this.fx, offset, pan)
    if (id === 'tread') {
      const amp = source.k
      note(270, 80, 0.53, 0.17 * amp, 'triangle')
      note(90, 27, 1.35, 0.61 * amp, 'sine', 0.075)
      note(1430, 151, 0.68, 0.3 * amp, 'noise', 0.09)
      note(660, 330, 0.4, 0.076 * amp, 'sine', 0.24)
      note(3340, 880, 0.82, 0.1 * amp, 'noise', 0.39)
    }
    if (id === 'murmur') {
      // A voiced formant and a short consonant per syllable.
      for (let j = 0; j < 4; j++) {
        const f = 127 + ((source.x * 17 + j * 43) % 87)
        note(f, f * (j === 2 ? 1.36 : 0.92), 0.19, 0.065, 'triangle', j * 0.16)
        note(760, 530, 0.1, 0.043, 'noise', j * 0.16)
      }
    }
    if (id === 'roots')
      for (let i = 0; i < 7; i++)
        note(315 + i * 51, 454 + i * 94, 1.4, 0.11, 'sine', i * 0.21)
    if (id === 'break') note(310, 41, 1.4, 0.54, 'noise')

    const cues = {
      foot: [460, 180, 0.15, 0.07, 'noise'],
      chip: [1320, 270, 0.21, 0.09, 'noise'],
      rumble: [60, 31, 3, 0.23, 'triangle'],
      ring: [1873, 1710, 5.2, 0.09],
      flock: [1630, 2350, 0.44, 0.08],
      servo: [247, 104, 0.45, 0.12, 'triangle'],
      bark: [490, 180, 0.16, 0.083, 'triangle'],
      whistle: [1120, 1760, 0.4, 0.08],
      letter: [840, 390, 0.51, 0.2, 'noise'],
      farewell: [215, 211, 2, 0.08],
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
    if (cues[id]) note(...cues[id])
    if (id === 'impact') this.tone(1150, 45, 1.6, 0.9, 'noise')
  }
  update(mode, w) {
    if (!this.ctx) return
    if (this.bank) this.landscape(mode === 'play' && !this.p.muted ? w : null)
    if (this.p.muted) return
    if (mode === 'play') {
      this.ear = w.inside ? w.actorX : w.p.x
      if (
        this.ctx.currentTime >= this.ambient &&
        !w.inside &&
        !['crush', 'end'].includes(w.cut) &&
        w.stage !== 11
      ) {
        this.ambient = this.ctx.currentTime + 0.72
        const wind = w.wind ?? 1
        if (!this.bank) this.tone(410, 175, 1.75, 0.052 * wind, 'noise')
        if (w.stage < 6) {
          if (!this.bank) this.tone(3420, 1610, 0.8, 0.026 * wind, 'noise')
          if (Math.abs(this.ear - w.people.dog.x) < 120 && this.beat % 4 === 0)
            this.event('bark', w.people.dog)
        }
        if (!this.bank && (w.cut === 'arrival' || w.stage === 6)) {
          for (const a of w.fleet.ships) {
            const { volume, pan } = spatial(a.x, this.ear)
            this.tone(68, 58, 1.6, 0.21 * volume, 'triangle', this.fx, 0, pan)
            this.tone(850, 105, 1.25, 0.2 * volume, 'noise', this.fx, 0.05, pan)
          }
        }
      }
    }
    if (this.ctx.currentTime < this.next) return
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
    if (cut === 'river' && w.elapsed >= 6 && w.elapsed < 11) {
      if (!this.bank) this.tone(98, 37, 1.8, 0.14)
      this.next = this.ctx.currentTime + 1.1
      return
    }
    const n = this.beat++
    const seq = dark
      ? [40, 60, 42, 40, 80, 42, 60, 45]
      : s < 0
        ? [110, 165, 220, 330, 247, 165, 147, 220]
        : [196, 247, 392, 294, 220, 330, 370, 247]
    const hz =
      seq[n % 8] * (mode === 'books' ? 1.5 : s === 3 || s === 4 ? 0.75 : 1)
    this.next = this.ctx.currentTime + (dark ? 0.51 : 0.79)
    this.tone(
      hz,
      hz,
      2.6,
      s === 10 ? 0.053 : 0.19,
      dark ? 'triangle' : 'sine',
      this.music,
    )
    if (n % 4 === 0) this.tone(hz / 2, hz / 2, 3.7, 0.16, 'sine', this.music)
    if (!play || this.bank) return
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
