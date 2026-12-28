import {weather,weatherStep,damage,shock,splash} from './weather.js'
import {population,residents} from './residents.js'
import {street,settlement} from './settlement.js'
import {fleet,machines,posts} from './machines.js'
import {actor,directPlayer} from './animation.js'
// Coordinates are measured at the centre of the feet, Y grows downwards.
export const floor = 288,
  tick = 1 / 120
export const clamp = (x, min, max) => Math.max(min, Math.min(max, x))
export const actions = ['left', 'right', 'jump', 'run', 'down', 'use']
export const defaults = {
  master: 70,
  music: 45,
  fx: 75,
  lang: 0,
  scale: 1,
  res: 1,
  muted: false,
  keys: {
    left: 'KeyA',
    right: 'KeyD',
    jump: 'Space',
    run: 'ShiftLeft',
    down: 'KeyS',
    use: 'KeyE',
  },
}

export function read(key) {
  try {
    return JSON.parse(localStorage.getItem('GAME.' + key))
  } catch {
    return null
  }
}
export function settings() {
  const data = read('prefs'),
    result = structuredClone(defaults)
  if (!data) return result
  for (const k of ['master', 'music', 'fx'])
    if (Number.isFinite(data[k])) result[k] = clamp(data[k], 0, 100)
  for (const [k, list] of Object.entries({
    scale: [0.9, 1, 1.1],
    res: [1, 2, 3],
    lang: [0, 1],
    muted: [true, false],
  }))
    if (list.includes(data[k])) result[k] = data[k]
  const codes = actions.map((k) => data.keys?.[k])
  if (
    codes.every((k) =>
      /^Key[A-Z]$|^Digit\d$|^Shift(Left|Right)$|^Space$/.test(k),
    ) &&
    new Set(codes).size === 6
  )
    result.keys = Object.fromEntries(actions.map((k) => [k, data.keys[k]]))
  return result
}
export const stages = [
  // spawn, destination, objective in Russian and English
  [80, 225, 'Подойди к голубю', 'Approach the pigeon'],
  [
    225,
    820,
    'Перепрыгни ограду и найди аптекаря',
    'Jump the wall and find the apothecary',
  ],
  [820, 1280, 'Отнеси лекарство домой', 'Bring the medicine home'],
  [116, 318, 'Передай лекарство маме', 'Give Mother the medicine'],
  [318, 534, 'Выйди к реке', 'Go outside to the river'],
  [1280, 1634, 'Набери воды на пристани', 'Fetch water at the pier'],
  [1634, 1280, 'Скорее домой!  ←', 'Hurry home!  ←'],
  [96, 1530, 'Доберись до города  →', 'Reach the town  →'],
  [1530, 1870, 'Помоги аптекарю', 'Help the apothecary'],
  [1870, 2370, 'Уведи девочку к лодке', 'Take the girl to the boat'],
  [2490, 2610, 'Обыщи берег', 'Search the bank'],
  [2610, 2610, 'Волк', 'Wolf'],
]
export function snapshot(stage) {
  return {
    version: 1,
    book: 1,
    unlocked: [1],
    chapters: stage === 11 ? ['prologue'] : [],
    stage,
    x: stages[stage][0],
    y: floor,
  }
}
export function valid(s) {
  return (
    s?.version === 1 &&
    s.book === 1 &&
    Number.isInteger(s.stage) &&
    !!stages[s.stage] &&
    s.x === stages[s.stage][0] &&
    s.y === floor &&
    Array.isArray(s.unlocked) &&
    s.unlocked.length === 1 &&
    s.unlocked[0] === 1 &&
    JSON.stringify(s.chapters) === JSON.stringify(snapshot(s.stage).chapters)
  )
}
export function player(x) {
  return {
    ...actor('flock','flock',x,floor),
    vx: 0,
    vy: 0,
    ground: true,
    face: 1,
    grace: 0.1,
    buffer: 0,
    crouch: false,
    land: 0,
    air: 0,
    step: 0,
  }
}
export function move(p, held, pressed, walls, bounds, dt, sound) {
  p.crouch = !!held.down && p.ground
  const dir = Number(!!held.right) - Number(!!held.left)
  const speed = p.crouch ? 45 : held.run ? 190 : 112
  const accel = (p.ground ? (dir ? 900 : 1250) : 600) * dt
  p.vx += clamp(dir * speed - p.vx, -accel, accel)
  if (dir) p.face = dir
  p.grace = p.ground ? 0.1 : p.grace - dt
  p.buffer = pressed.jump ? 0.12 : p.buffer - dt
  p.land -= dt
  if (p.buffer > 0 && p.grace > 0) {
    p.vy = -320
    p.buffer = p.grace = 0
    p.ground = p.crouch = false
    p.air = 0
    sound('jump')
  }
  if (!held.jump && p.vy < -150) p.vy = -150
  p.vy += 800 * dt
  const oldX = p.x,
    oldY = p.y
  p.x = clamp(p.x + p.vx * dt, ...bounds)
  if (p.x===oldX) p.vx=0
  for (const [x, y, width] of walls) {
    if (oldY <= y || p.x + 8 <= x || p.x - 8 >= x + width) continue
    p.x = oldX < x ? x - 8 : x + width + 8
    p.vx = 0
  }
  let support = walls===villageWalls?street(p.x):floor
  if(p.ground&&walls===villageWalls&&oldY>=street(oldX)-.01)p.y=support
  for (const [x, y, width] of walls)
    if (p.x + 8 > x && p.x - 8 < x + width && oldY <= y)
      support = Math.min(support, y)
  p.y += p.vy * dt
  if (p.y >= support) {
    if (!p.ground) {
      p.land = 0.15
      sound('land')
    }
    p.ground = true
    p.y = support
    p.vy = 0
    p.step += Math.abs(p.x - oldX)
    if (p.step > 30) {
      p.step = 0
      sound('step')
    }
  } else {
    p.ground = false
    p.air += dt
  }
}
export const walls = [[480, 256, 64]]
const villageWalls=walls
export const cover = [230, 485, 745, 980, 1240, 1420]
const debris = [
  [600, 256, 48],
  [1090, 256, 48],
]
export const beams=posts
export function watch() {
  return { state: 'patrol', heat: 0, wait: 0, target: 0, eye: 0, hidden: false }
}
export function scan(ai, p, time, dt, guards) {
  const origin = beams.reduce((a, b) =>
    Math.abs(a - p.x) < Math.abs(b - p.x) ? a : b,
  )
  ai.eye = origin
  const sweep = origin + Math.sin(time * 1.25 + origin) * 230
  ai.target =
    ai.state === 'alarm' ? p.x : ai.state === 'search' ? ai.target : sweep
  const [eye,top]=guards?.find(g=>g.post===origin)?.lens??[origin,54]
  const head = p.y - (p.crouch?23:38)
  const depth=(head-top)/(floor-top)
  const inBeam=Math.abs(p.x-(eye+(ai.target-eye)*depth))<103*depth
  // Project the sightline at each wall or stone between the sensor and the head.
  const blocked = [...debris, ...cover.map((x) => [x - 28, 255, 56])].some(
    ([x, y, w]) => {
      const edge = clamp(p.x, x, x + w)
      if (edge === p.x) return head >= y
      return (
        (p.x - edge) * (eye - edge) < 0 &&
        head + ((top - head) * (edge - p.x)) / (eye - p.x) >= y
      )
    },
  )
  ai.hidden = blocked
  const moving = Math.abs(p.vx) > 6 || !p.ground
  if (ai.state === 'alarm') {
    ai.wait -= dt
    if (blocked) {
      ai.state = 'search'
      ai.wait = 1.4
      ai.heat = 0.3
    } else if (ai.wait <= 0) return true
  } else if (ai.state === 'search') {
    ai.wait -= dt
    if (ai.wait <= 0) {
      ai.state = 'patrol'
      ai.heat = 0
    }
  } else {
    ai.heat = clamp(
      ai.heat + dt * (inBeam && !blocked && moving ? 1.35 : -0.85),
      0,
      1,
    )
    ai.state = ai.heat === 1 ? 'alarm' : ai.heat > 0.32 ? 'alert' : 'patrol'
    if (ai.state === 'alarm') ai.wait = 1.25
  }
  return false
}

export const script = {
  0: [
    [
      'Мама • Флок, дедушка заболел. Забери у аптекаря лекарство и принеси домой.',
      'Mother • Flock, Grandfather is ill. Please get his medicine from the apothecary and bring it home.',
    ],
  ],
  1: [
    [
      'Аптекарь • Вот капли для твоего дедушки. Держи крепче!',
      'Apothecary • Here are the drops for your grandfather. Hold them tight!',
    ],
  ],
  3: [
    [
      'Мама • Спасибо, Флок. Он только что уснул.',
      'Mother • Thank you, Flock. He just fell asleep.',
    ],
    [
      'Мама • Наберёшь свежей воды из реки?',
      'Mother • Will you bring some fresh water from the river?',
    ],
  ],
  6: [
    [
      'Флок • Мама! Дедушка! Дайте руки, я вас выведу!',
      'Flock • Mother! Grandfather! Take my hands, I’ll get you out!',
    ],
  ],
  8: [
    [
      'Флок • Я сдвину эту балку. Помогите мне!',
      'Flock • I’ll move this beam. Help me!',
    ],
    [
      'Аптекарь • Оставь, Флок. Мне уже не выбраться.',
      'Apothecary • Leave it, Flock. I won’t make it out.',
    ],
    [
      'Девочка • Папа, я останусь с тобой!',
      'Girl • Papa, I’m staying with you!',
    ],
    [
      'Аптекарь • Флок, уведи мою дочь к лодкам. Прошу тебя.',
      'Apothecary • Flock, take my daughter to the boats. Please.',
    ],
  ],
  9: [
    [
      'Флок • Они отчалили… Он идёт сюда!',
      'Flock • They’ve left… It’s coming this way!',
    ],
  ],
  10: [
    ['Флок • Ты где? Слышишь меня?', 'Flock • Where are you? Can you hear me?'],
  ],
}
export const durations = {
  arrival: 8,
  crush: 6,
  mages: 5,
  river: 7,
  end: 11,
  caught: 1.2,
}
export class World {
  constructor(stage, emit) {
    this.emit = emit
    this.time = 0
    this.town=settlement(stage)
    this.people=population()
    this.fleet=fleet()
    this.fx=weather()
    this.invasion=stage===6?8:0
    this.start(stage)
  }
  start(stage) {
    this.stage = stage
    this.room = stage === 3 || stage === 4
    this.bounds = this.room
      ? [70, 560]
      : stage < 7
        ? [24, 1645]
        : stage < 10
          ? [36, 2385]
          : [2474, 2760]
    this.walls = this.room ? [] : stage < 7 ? walls : debris
    if ([0, 1, 2, 7, 8].includes(stage)) this.bounds[1] = stages[stage][1] + 66
    this.maxCam = this.room ? 0 : stage < 7 ? 1280 : 2160
    this.p = player(stages[stage][0])
    directPlayer(this,0)
    if (stage === 6) this.p.face = -1
    this.cam = clamp(this.p.x - 300, 0, this.maxCam)
    this.ai = watch()
    this.ai.target = this.ai.eye = 410
    this.cut = ''
    this.line = -1
    this.elapsed = 0
    this.fade = 0.36
    this.girl = this.p.x - 40
    this.note = null
    this.finished = stage === 11
  }
  get breakTime(){return 3}
  get impactTime(){return 1.5}
  get struggle(){return Math.pow(Math.sin(this.elapsed*1.8),2)*.6}
  strike(x,y,k){shock(this,x,y,k);this.emit('tread',{x,y,k})}
  get near() {
    return this.p.ground && Math.abs(this.p.x - stages[this.stage][1]) <= 44
  }
  get extra() {
    if (!this.p.ground) return null
    if (this.room && Math.abs(this.p.x - 425) < 33)
      return ['Дедушка тихо дышит.', 'Grandfather breathes softly.']
    if (this.stage < 3 && Math.abs(this.p.x - 645) < 33)
      return [
        'На колодце вырезана развилка, как на моём воротнике.',
        'The well bears the same forked branch as my collar.',
      ]
    if (this.stage === 7 && Math.abs(this.p.x - 860) < 35)
      return [
        'Флок • Выходите за мной, пока он отвернулся!',
        'Flock • Follow me while it looks away!',
      ]
  }
  advance() {
    const prev = this.stage,
      next = prev + 1
    const old = this.p,
      cam = this.cam,
      girl = this.girl
    this.start(next)
    if (![2, 4, 6, 9].includes(prev)) {
      this.p = old
      old.vx = 0
      this.cam = cam
      this.fade = 0
      if (next === 6) this.p.face = -1
      this.girl = next === 9 ? old.x - 40 : girl
    }
    this.emit('save', snapshot(next))
  }
  cinematic(id) {
    this.cut = id
    this.elapsed = 0
    this.p.vx = 0
    this.emit(id)
  }
  interact() {
    if (this.note) {
      this.note = null
      return
    }
    if (this.line < 0 && !this.near) {
      this.note = this.extra
      if (this.note) {
        this.p.vx = 0
        this.emit('use')
      }
      return
    }
    this.emit('use')
    this.p.vx = 0
    this.p.face = this.stage === 6 ? -1 : 1
    if (script[this.stage]?.[++this.line]) return
    this.line = -1
    const id = { 5: 'arrival', 6: 'crush', 7: 'mages', 9: 'river', 10: 'end' }[
      this.stage
    ]
    if (id) this.cinematic(id)
    else this.advance()
  }
  update(dt, held, pressed) {
    if (this.finished) return
    this.simulate(dt,held,pressed)
    weatherStep(this,dt)
    machines(this,dt)
    residents(this,dt)
    if(this.stage>=7 || this.cut==='crush'&&this.elapsed>=this.impactTime){
      for(const a of this.town.buildings)a.damage=Math.max(a.damage,a.x===1280?2:1)
    }
    directPlayer(this,dt)
  }
  simulate(dt,held,pressed){
    this.time += dt
    this.fade = Math.max(0, this.fade - dt)
    if (this.cut) {
      const last = this.elapsed
      this.elapsed += dt
      const at = { crush: 1.5, mages: 3, arrival: 5, river: 2 }[this.cut]
      if(this.cut==='crush'&&last<at&&this.elapsed>=at)damage(this,1280,2)
      if(this.cut==='river'&&last<at&&this.elapsed>=at)splash(this,this.p.x)
      if (last < at && this.elapsed >= at)
        this.emit(this.cut === 'river' ? 'water' : 'impact')
      if (this.elapsed >= durations[this.cut]) {
        if (this.cut === 'caught') this.start(7)
        else if (this.cut === 'end') {
          this.advance()
          this.finished = true
        } else this.advance()
      }
      return
    }
    if (pressed.use) {
      this.interact()
      return
    }
    if (this.note || this.line >= 0) return
    move(this.p, held, pressed, this.walls, this.bounds, dt, this.emit)
    this.cam +=
      (clamp(this.p.x - 300 + this.p.face * 24, 0, this.maxCam) - this.cam) *
      (1 - Math.exp(-5 * dt))
    if (this.stage === 7) {
      const previous = this.ai.state
      if (scan(this.ai, this.p, this.time, dt,this.fleet.guards)) this.cinematic('caught')
      else if (previous !== this.ai.state && this.ai.state === 'alarm')
        this.emit('alarm')
    }
    if (this.stage === 9)
      this.girl += clamp(this.p.x - 36 - this.girl, -180 * dt, 180 * dt)
  }
}
