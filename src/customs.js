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
export class Customs {
  constructor(stage, emit) {
    Object.assign(this, {
      stage,
      emit,
      p: { x: 390 },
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
  spawn() {
    const training = this.kills < 6
    for (let i = 0; i < (training ? 1 : 3); i++) {
      const id = this.kills + i,
        gun = id === 0 || id === 4 || i === 2
      this.foes.push({
        id,
        gun,
        x: id === 0 ? 445 : i === 1 ? 22 : 610 - i * 50,
        hp: training ? 1 : 3,
        stun: 0,
        aim: 0,
        wait: 0.5 + i * 0.5,
      })
    }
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
    if (!this.hp) {
      if (b.use)
        Object.assign(this, new Customs(13, this.emit), {
          walk: 0,
          low: false,
          vine: false,
          prepared: false,
          move: null,
        })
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
    for (const k of ['cool', 'immune', 'air', 'magic'])
      this[k] = Math.max(0, this[k] - dt)
    this.fx = this.fx.filter((f) => (f.age += dt) < f.life)
    if (!this.foes.length) {
      if (this.cool || this.fx.length) return
      if (this.kills === 15) {
        this.emit('rumble')
        this.low = false
        this.air = 0
        this.vine = false
        this.checkpoint(14)
      } else this.spawn()
      return
    }
    const training = this.kills < 6
    if (!training) {
      this.low = h.down && !this.air
      if (b.jump && !this.air) {
        this.air = 0.65
        this.emit('jump')
      }
      const dir = Number(!!h.right) - Number(!!h.left)
      this.walk = dir
      p.x = clamp(p.x + dir * dt * (this.low ? 74 : 176), 24, 616)
      if (!this.magic && b.vine) {
        this.vine = true
        this.emit('roots')
      }
      if (!this.cool) {
        if (b.root && !this.magic) this.attack(4)
        else if (b.run) this.attack(1)
        else if (b.use)
          this.attack(this.vine ? 5 : this.air ? 2 : this.low ? 3 : 0)
      }
    }
    for (const e of this.foes) {
      const dx = p.x - e.x,
        d = Math.abs(dx)
      if (training && d <= (e.gun ? 230 : 54)) {
        this.lesson = this.kills
        this.face = -Math.sign(dx)
        return
      }
      if ((e.stun -= dt) > 0) continue
      e.wait -= dt
      if (e.aim > 0) {
        if ((e.aim -= dt) <= 0) {
          e.wait = e.gun ? 2 : 1.2
          this.emit(e.gun ? 'break' : 'chip', { k: 0.4 })
          this.fx.push({
            name: 'line',
            x: e.x,
            y: e.gun ? 206 : 228,
            dir: e.dir,
            len: e.gun ? 660 : 65,
            age: 0,
            life: 0.12,
          })
          if (
            !this.immune &&
            dx * e.dir >= 0 &&
            (e.gun ? !this.low && this.air < 0.12 : d < 66 && !this.air)
          ) {
            this.hp--
            this.immune = 1
            this.emit('caught')
            if (!this.hp) return
          }
        }
      } else if (d > (e.gun ? 230 : 46))
        e.x += Math.sign(dx) * dt * (training ? 215 : 66 + e.id * 2)
      else if (e.wait <= 0) {
        e.aim = e.gun ? 1 : 0.6
        e.dir = Math.sign(dx) || 1
      }
    }
  }
  attack(n) {
    const x = this.p.x
    const target = this.foes.reduce((a, z) =>
      Math.abs(z.x - x) < Math.abs(a.x - x) ? z : a,
    )
    this.face = Math.sign(target.x - x) || 1
    this.move = n
    this.cool = n === 0 ? 0.3 : 0.49
    if (n >= 4) {
      this.magic = 2
      this.vine = false
      this.emit('roots')
    }
    const center = n === 4 ? target.x : x
    if (n === 5) this.effect('lash', x, 211, 0.38)
    if (n === 4) this.effect('sigil', center, 253, 1.15)
    this.emit('use')
    this.foes = this.foes.filter((e) => {
      if (Math.abs(e.x - center) > [65, 88, 94, 72, 105, 165][n]) return true
      this.emit('chip')
      this.effect('strike', e.x, 210, 0.42)
      if (n >= 4) this.effect('briar', e.x, 252, 1.2)
      e.hp -= [1, 2, 2, 2, 2, 3][n]
      e.aim = 0
      e.stun = n === 4 ? 2 : 0.46
      e.x = clamp(e.x + (Math.sign(e.x - x) || 1) * (n === 1 ? 80 : 6), 18, 622)
      if (e.hp <= 0) {
        this.kills++
        this.fx.push({
          name: 'fall',
          gun: e.gun,
          x: e.x,
          y: 250,
          dir: Math.sign(e.x - x) || 1,
          age: 0,
          life: 0.49,
        })
      }
      return e.hp > 0
    })
  }
  effect(name, x, y, life) {
    this.fx.push({ name, x, y, life, age: 0 })
  }
}
