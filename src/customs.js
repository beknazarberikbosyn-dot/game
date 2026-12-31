import { clamp, snapshot } from './world.js'

const script = [
  [
    0,
    'КНИГА I   ◆   ОРДГРАД\nДевятнадцать лет спустя',
    'BOOK I   ◆   ORDGRAD\nNineteen years later',
  ],
  [
    4,
    'Машинист   —   Эй! Вы же рельсы загородили!',
    'Driver   —   Hey! You’ve blocked the line!',
    'servo',
  ],
  [
    7,
    'Таможня   —   Ночной досмотр. Сколько вагонов?',
    'Customs   —   Night inspection. How many cars?',
  ],
  [
    10,
    'Машинист   —   Три. Уголь, станки… и почта.',
    'Driver   —   Three. Coal, machinery… and mail.',
  ],
  [
    13,
    'Пограничник   —   Первый чист. Открывай следующий.',
    'Officer   —   First one clear. Open the next.',
    'hatch',
  ],
  [
    16,
    'Охранник   —   Станки по описи. Осталась почта.',
    'Guard   —   Machinery checks out. Just the mail left.',
    'hatch',
  ],
  [
    19,
    'Пограничник   —   Слышу голоса. Открывай!',
    'Officer   —   I hear voices. Open up!',
    'chip',
  ],
  [
    22,
    'Машинист   —   С-сейчас… Ключ… руки трясутся.',
    'Driver   —   J-just a moment… The key… My hands are shaking.',
    'jar',
  ],
  [
    25,
    'Пограничник   —   Семеро?! Паспорта. Каждый по очереди.',
    'Officer   —   Seven of you?! Passports. One at a time.',
    'hatch',
  ],
  [
    29,
    'Пассажир   —   Вот мой. У меня в Ор… в Ордграде сестра.',
    'Passenger   —   Here’s mine. My sister lives in Ord… Ordgrad.',
    'letter',
  ],
  [
    33,
    'Пограничник   —   Печать зеркальная. Фальшивка!',
    'Officer   —   The seal is backwards. A forgery!',
  ],
  [
    36,
    'Пограничник   —   Все семеро нелегалы. Всех здесь и расстреляю.',
    'Officer   —   Seven illegal immigrants. I’ll shoot the lot of you right here.',
    'alarm',
  ],
  [
    40,
    'Флок   —   Спокойно. Дайте ему сказать, где он взял паспорт.',
    'Flock   —   Easy. Let him tell you where he got that passport.',
  ],
  [
    44,
    'Флок   —   Мы выйдем по одному. Только опустите оружие.',
    'Flock   —   We’ll come out one at a time. Just lower your weapons.',
  ],
  [
    47,
    'Пограничник   —   Сядь. Ты будешь вторым.',
    'Officer   —   Sit down. You’re next.',
    'servo',
  ],
]
const moves = ['use', 'run', 'jump', 'down', 'root', 'vine']
const lessons = [
  ['Кулак · сорви выстрел', 'Punch · stop the shot'],
  ['Удар ногой · оттолкни врага', 'Kick · knock the enemy back'],
  ['Прыжок → удар сверху', 'Jump → overhead punch'],
  ['Присядь → удар снизу', 'Crouch → uppercut'],
  ['Кровь · призови корни под целью', 'Blood · summon roots under the target'],
  ['Кровь · оплети кулак корнями', 'Blood · wrap your fist in roots'],
]
export const safeDistance = 96
const reach = [65, 88, 94, 72, 105, 165]
const damage = [1, 2, 2, 2, 2, 3]
export const counterDuration = { kick: 0.73, slam: 1.4 }
export const gate = 908
export const threshold = 420
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export class Customs {
  constructor(stage, emit) {
    Object.assign(this, {
      stage,
      emit,
      p: { x: 390, z: 0 },
      bodies: [],
      crossing: 0,
      doorHeld: false,
      depth: 0,
      inside: true,
      actorX: 390,
      time: 0,
      beat: 0,
      hp: 8,
      kills: 0,
      foes: [],
      fx: [],
      cool: 0,
      magic: 0,
      immune: 0,
      air: 0,
      lesson: -1,
      counter: null,
      stride: 0,
      recoil: 0,
      pause: 0,
      walk: 0,
      low: false,
      vine: false,
      prepared: false,
      move: null,
      windup: 0,
      face: 1,
    })
    if (stage === 13) this.spawn()
    if (stage === 14) this.kills = 15
  }
  checkpoint(stage) {
    this.stage = stage
    this.time = 0
    this.emit('save', snapshot(stage))
  }
  get edge() {
    return this.inside ? 616 : gate
  }
  get atDoor() {
    return this.kills >= 6 && Math.abs(this.p.x - threshold) < 44
  }
  enter(e, i) {
    e.entry = 0.56 + i * 0.27
    e.x = this.inside ? threshold : gate
    e.z = -25
    e.aim = e.swing = 0
    e.walking = true
  }
  spawn(arriving = false) {
    const training = this.kills < 6
    for (let i = 0; i < (training ? 1 : 3); i++) {
      const id = this.kills + i,
        gun = id === 0 || id === 4 || i === 2
      this.foes.push({
        id,
        entry: 0,
        z: 0,
        officer: id === 13,
        stride: 0,
        walking: false,
        swing: 0,
        gun,
        x: id === 0 ? 445 : i === 1 ? 22 : 610 - i * 50,
        hp: training ? 1 : id === 13 ? 10 : 3,
        stun: 0,
        aim: 0,
        wait: 0.5 + i * 0.5,
      })
    }
    if (arriving) this.foes.forEach((e, i) => this.enter(e, i))
    if (!this.kills) {
      this.lesson = 0
      this.foes[0].aim = 1
      this.foes[0].dir = -1
    }
  }
  message(lang, key) {
    if (this.stage === 12) return script[this.beat][1 + lang]
    if (this.stage === 14)
      return (
        this.time < 2
          ? ['Флок   —   Что… за боль?!', 'Flock   —   What… is this pain?!']
          : this.time < 5
            ? [
                'Пассажир   —   Флок! Ты меня слышишь?',
                'Passenger   —   Flock! Can you hear me?',
              ]
            : [
                'КНИГА I   ◆   Продолжение следует',
                'BOOK I   ◆   To be continued',
              ]
      )[lang]
    if (this.counter || this.crossing) return ''
    if (!this.hp)
      return (
        ['Флок упал · повторить бой', 'Flock fell · retry fight'][lang] +
        '  [' +
        key('use') +
        ']'
      )
    const n = this.lesson
    if (n < 0 && this.foes.some((e) => e.gun && e.aim > 0))
      return (
        ['Присядь под выстрелом', 'Duck under the shot'][lang] +
        '  [' +
        key('down') +
        ']'
      )
    if (this.foes.some((e) => e.officer))
      return (
        [
          'Офицер отбивает удары. Отойди и призови корни',
          'He counters strikes. Step back and cast roots',
        ][lang] +
        '  [' +
        key('root') +
        ']'
      )
    if (n < 0) return ''
    if (this.prepared) return lessons[n][lang] + '  ◆  [' + key('use') + ']'
    const combo = [2, 3, 5].includes(n)
    return (
      lessons[n][lang] +
      '   [' +
      key(moves[n]) +
      ']' +
      (combo ? ' → [' + key('use') + ']' : '')
    )
  }
  update(dt, h, b) {
    if (this.finished) return
    if (this.stage === 12) {
      this.time += dt
      if (
        this.time < 4 &&
        Math.floor(this.time * 5) !== Math.floor((this.time - dt) * 5)
      )
        this.emit('foot', { k: 1.2 })
      if (this.time >= script[this.beat + 1]?.[0]) {
        const sound = script[++this.beat][3]
        if (sound) this.emit(sound)
      }
      if (this.time >= 49 || (this.time >= 4 && b.use)) {
        this.checkpoint(13)
        this.spawn()
      }
      return
    }
    if (this.stage === 14) {
      this.time += dt
      this.finished = this.time > 6
      return
    }
    if (!this.hp && !this.counter) {
      if (b.use) Object.assign(this, new Customs(13, this.emit))
      return
    }
    if (!h.north) this.doorHeld = false
    if (this.crossing) {
      this.crossing = Math.max(0, this.crossing - dt)
      this.stride += dt * 9
      if (this.crossing <= 0.42 && !this.switched) {
        this.switched = true
        this.inside = !this.inside
        this.p.x = threshold
        this.p.z = -12
        this.depth = 1
        this.walk = 1
        this.immune = 1.1
        this.fx = []
        this.foes.forEach((e, i) => {
          this.enter(e, i)
          e.x = threshold
          e.entry += 0.6
        })
      }
      return
    }
    if (this.pause > 0) {
      this.pause -= dt
      return
    }
    const p = this.p
    if (this.lesson >= 0) {
      const n = this.lesson
      if (!b[this.prepared ? 'use' : moves[n]]) return
      if (!this.prepared && [2, 3, 5].includes(n)) {
        this.prepared = true
        this.air = n === 2 ? 0.4 : 0
        this.low = n === 3
        this.vine = n === 5
        return
      }
      this.lesson = -1
      this.prepared = false
      this.attack(n)
      this.low = false
      return
    }
    this.time += dt
    for (const k of ['cool', 'immune', 'air', 'magic', 'recoil'])
      this[k] = Math.max(0, this[k] - dt)
    for (const f of this.fx) {
      f.age += dt
      if (f.age >= f.life && f.name === 'fall')
        this.bodies.push({ ...f, inside: this.inside })
    }
    this.fx = this.fx.filter((f) => f.age < f.life)
    if (this.counter) {
      this.resolveCounter(dt)
      return
    }
    if (this.windup > 0 && (this.windup -= dt) <= 0) {
      this.hit()
      if (this.counter || this.pause > 0) return
    }
    if (!this.foes.length) {
      if (this.cool || this.fx.length) return
      if (this.kills === 15) {
        this.emit('rumble')
        this.low = false
        this.air = 0
        this.vine = false
        this.checkpoint(14)
      } else this.spawn(true)
      return
    }
    const training = this.kills < 6
    if (training && this.windup > 0) return
    if (!training) {
      this.low = h.down && !this.air
      if (b.jump && !this.air) {
        this.air = 0.65
        this.emit('jump')
      }
      const dir = Number(!!h.right) - Number(!!h.left)
      this.depth = Number(!!h.south) - Number(!!h.north)
      const speed = (this.low ? 74 : 176) / (dir && this.depth ? Math.SQRT2 : 1)
      p.z = clamp(p.z + dt * speed * this.depth, -28, 57)
      if (
        this.atDoor &&
        p.z <= -26 &&
        h.north &&
        !this.air &&
        !this.cool &&
        !this.doorHeld &&
        !this.fx.some((f) => f.name === 'fall')
      ) {
        this.crossing = 0.84
        this.switched = false
        this.doorHeld = true
        this.emit('hatch')
        return
      }
      this.walk = dir || this.depth
      if (dir && !this.cool) this.face = dir
      this.stride += Math.abs(this.walk) * dt * (this.low ? 9 : 16)
      p.x = clamp(p.x + dir * dt * speed, 24, this.edge)
      if (!this.magic && b.vine) {
        this.vine = true
        this.emit('roots')
      }
      if (!this.cool && this.foes.some((e) => !e.entry)) {
        if (b.root && !this.magic) this.attack(4)
        else if (b.run) this.attack(1)
        else if (b.use)
          this.attack(this.vine ? 5 : this.air ? 2 : this.low ? 3 : 0)
      }
    }
    for (const e of this.foes) {
      if (e.entry > 0) {
        const progress = clamp(1 - e.entry / 0.56, 0, 1)
        if (progress > 0) {
          e.stride += dt * 11
          e.z = -25 + progress * 25
          const start = e.x > 700 ? gate : threshold
          e.x =
            start === gate
              ? gate - 40 * progress
              : threshold + progress * (e.id % 3 === 1 ? -7 : 26)
        }
        e.entry = Math.max(0, e.entry - dt)
        if (!e.entry) e.z = 0
        continue
      }
      e.swing = Math.max(0, e.swing - dt)
      e.walking = false
      const dx = p.x - e.x,
        d = Math.abs(dx)
      if (training && d <= (e.gun ? 230 : 54)) {
        this.lesson = this.kills
        this.face = -Math.sign(dx)
        return
      }
      if ((e.stun -= dt) > 0) continue
      if (!e.aim && Math.abs(p.z - e.z) > 3) {
        e.z += Math.sign(p.z - e.z) * dt * 85
        e.stride += dt * 6
        e.walking = true
        if (Math.abs(p.z - e.z) > 15) continue
      }
      e.wait -= dt
      if (e.aim > 0) {
        if ((e.aim -= dt) <= 0) {
          e.swing = 0.3
          e.wait = e.gun ? 2 : 1.2
          this.emit(e.gun ? 'break' : 'chip', { k: 0.4 })
          this.fx.push({
            name: 'line',
            x: e.x,
            y: e.z + (e.gun ? 206 : 228),
            dir: e.dir,
            len: e.gun ? 660 : 65,
            age: 0,
            life: 0.12,
          })
          if (
            !this.immune &&
            dx * e.dir >= 0 &&
            Math.abs(p.z - e.z) < 18 &&
            (e.gun ? !this.low && this.air < 0.12 : d < 66 && !this.air)
          ) {
            this.hp = Math.max(0, this.hp - (e.officer ? 2 : 1))
            this.recoil = 0.26
            this.effect('strike', p.x, 210 + p.z, 0.27)
            this.immune = 1
            this.emit('caught')
            if (!this.hp) return
          }
        }
      } else if (d > (e.gun ? 230 : e.officer ? 56 : 46)) {
        const speed = training ? 215 : e.officer ? 62 : 66 + e.id * 2
        e.x += Math.sign(dx) * dt * speed
        e.walking = true
        e.stride += speed * dt * 0.098
      } else if (e.wait <= 0) {
        e.aim = e.gun ? 1 : 0.6
        e.dir = Math.sign(dx) || 1
      }
    }
  }
  attack(n) {
    const x = this.p.x
    const target = this.foes
      .filter((e) => !e.entry)
      .reduce((a, z) => (distance(z, this.p) < distance(a, this.p) ? z : a))
    this.face = Math.sign(target.x - x) || 1
    this.walk = this.depth = 0
    this.move = n
    this.windup = n === 0 ? 0.065 : n === 4 ? 0.08 : 0.115
    this.cool = n === 0 ? 0.3 : 0.49
    if (n >= 4) {
      this.magic = 2
      this.vine = false
      this.emit('roots')
    }
    this.emit('use')
  }
  // Resolve at contact, after anticipation. A spell only bypasses the
  // officer's guard when it lands outside his striking distance.
  hit() {
    const n = this.move,
      x = this.p.x
    const officer = this.foes.find((e) => e.officer && !e.entry)
    const d = officer ? distance(officer, this.p) : Infinity
    if (officer && d < safeDistance && d <= reach[n]) {
      if (n === 4) {
        this.effect('sigil', officer.x, 252, 0.45)
        this.emit('chip')
        return
      }
      this.counter = {
        foe: officer,
        kind: n === 2 ? 'slam' : 'kick',
        dir: Math.sign(x - officer.x) || 1,
        age: 0,
        start: x,
      }
      this.air = this.cool = officer.aim = officer.stun = 0
      this.walk = 0
      this.low = false
      return
    }
    const target = this.foes
      .filter((e) => !e.entry)
      .reduce((a, z) => (distance(z, this.p) < distance(a, this.p) ? z : a))
    const center = n === 4 ? target.x : x
    if (n === 5)
      this.fx.push({
        name: 'lash',
        x,
        y: 211 + this.p.z,
        age: 0,
        life: 0.38,
        dir: this.face,
      })
    if (n === 4) this.effect('sigil', center, 253 + target.z, 1.15)
    if (n !== 4)
      this.fx.push({
        name: 'gust',
        age: 0,
        life: 0.28,
        dir: this.face,
        x,
        y: 211 + this.p.z,
        move: n,
      })
    this.foes = this.foes.filter((e) => {
      if (
        e.entry ||
        distance(e, n === 4 ? target : this.p) > reach[n] ||
        (n < 4 && Math.abs(e.z - this.p.z) > 23)
      )
        return true
      if (e.officer && (n < 4 || d < safeDistance)) return true
      this.pause = 0.045
      e.swing = 0
      this.emit('chip')
      this.effect('strike', e.x, 210 + e.z, 0.42)
      if (n >= 4) this.effect('briar', e.x, 252 + e.z, 1.2)
      e.hp -= damage[n]
      e.aim = 0
      e.stun = e.officer ? 0.72 : n === 4 ? 2 : 0.46
      e.x = clamp(
        e.x + (Math.sign(e.x - x) || 1) * (n === 1 ? 80 : 6),
        18,
        this.edge,
      )
      if (e.hp <= 0) {
        this.kills++
        this.fx.push({
          name: 'fall',
          gun: e.gun,
          officer: e.officer,
          x: e.x,
          y: 250 + e.z,
          slot: e.id,
          dir: Math.sign(e.x - x) || 1,
          age: 0,
          life: 0.49,
        })
      }
      return e.hp > 0
    })
  }
  resolveCounter(dt) {
    const a = this.counter
    const slam = a.kind === 'slam'
    const contact = slam ? 0.8 : 0.24
    const push = clamp((a.age - contact) / 0.38, 0, 1)
    const hold = a.foe.x + a.dir * 55
    const start = a.start + (hold - a.start) * clamp(a.age / 0.14, 0, 1)
    this.p.x = clamp(
      start + a.dir * (1 - (1 - push) ** 3) * (slam ? 46 : 104),
      24,
      this.edge,
    )
    a.age += dt
    if (a.age >= contact && !a.impacted) {
      a.impacted = true
      this.hp = Math.max(0, this.hp - (slam ? 3 : 2))
      this.emit(slam ? 'rumble' : 'break', { k: 0.6 })
      this.effect(
        slam ? 'slam' : 'strike',
        clamp(this.p.x + (slam ? 19 : 0) * a.dir, 12, 628),
        (slam ? 255 : 218) + this.p.z,
        0.55,
      )
      this.pause = 0.085
      this.immune = 1.25
    }
    if (a.age >= counterDuration[a.kind]) {
      a.foe.wait = 0.8
      a.foe.stun = 0
      this.counter = null
    }
  }
  effect(name, x, y, life) {
    this.fx.push({ name, x, y, life, age: 0 })
  }
}
