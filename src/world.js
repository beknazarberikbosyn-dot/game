import { cameraStep } from './camera.js'
import { script, durations, events, performanceCues, markers } from './story.js'
export { script, durations }
import { weather, weatherStep, shock } from './weather.js'
import { population, residents } from './residents.js'
import { street, settlement, harbor } from './settlement.js'
import { throng, throngStep } from './crowd.js'
import { port, portStep } from './harbor.js'
import { district, districtStep } from './battle.js'
import { fleet, machines, posts } from './machines.js'
import { actor, directPlayer } from './animation.js'
// Coordinates are measured at the centre of the feet, Y grows downwards.
export const floor = 288,
  tick = 1 / 120
export const clamp = (x, min, max) => Math.max(min, Math.min(max, x))
export const actions = [
  'left',
  'right',
  'jump',
  'run',
  'down',
  'use',
  'north',
  'south',
]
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
    down: 'KeyC',
    north: 'KeyW',
    south: 'KeyS',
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
  if (data.keys && typeof data.keys === 'object' && !data.keys.north) {
    const keys = data.keys
    if (keys.down === 'KeyS' && !Object.values(keys).includes('KeyC'))
      keys.down = 'KeyC'
    for (const [k, prefer] of [
      ['north', 'KeyW'],
      ['south', 'KeyS'],
    ])
      keys[k] = [prefer, 'KeyC', 'KeyV', 'KeyB', 'KeyN'].find(
        (v) => !Object.values(keys).includes(v),
      )
  }
  const codes = actions.map((k) => data.keys?.[k])
  if (
    codes.every((k) =>
      /^Key[A-Z]$|^Digit\d$|^Shift(Left|Right)$|^Space$/.test(k),
    ) &&
    new Set(codes).size === actions.length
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
  [
    1870,
    2370,
    'Уведи девочку в порт, к пароходу  →',
    'Take the girl to the steamer  →',
  ],
  [3290, 3410, 'Обыщи берег', 'Search the bank'],
  [3410, 3410, 'Волк', 'Wolf'],
  [300, 300, 'Досмотр', 'Inspection'],
  [300, 300, 'Таможня', 'Customs'],
  [300, 300, 'Обморок', 'Blackout'],
]
export function snapshot(stage) {
  return {
    version: 1,
    book: 1,
    unlocked: [1],
    chapters: stage >= 11 ? ['prologue'] : [],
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
    // Checkpoints move between versions; only the stage decides where to start.
    Number.isFinite(s.x) &&
    s.y === floor &&
    Array.isArray(s.unlocked) &&
    s.unlocked.length === 1 &&
    s.unlocked[0] === 1 &&
    JSON.stringify(s.chapters) === JSON.stringify(snapshot(s.stage).chapters)
  )
}
export function player(x) {
  return {
    ...actor('flock', 'flock', x, floor),
    vx: 0,
    vy: 0,
    ground: true,
    z: 0,
    vz: 0,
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
  const depth = Number(!!held.south) - Number(!!held.north)
  const speed =
    (p.crouch ? 45 : held.run ? 190 : 112) / (dir && depth ? Math.SQRT2 : 1)
  const pier = walls === villageWalls ? p.x > 1540 : p.x > 2260 && p.x < 3250
  const limit = pier ? 10 : 44
  const z = clamp(p.z + depth * speed * dt, -limit, limit)
  const blocked = walls.some(
    ([x, y, b]) =>
      p.y > y && p.x > x - 8 && p.x < x + b + 8 && Math.abs(z) < 14,
  )
  const next = blocked ? p.z : z
  p.vz = (next - p.z) / dt
  p.z = next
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
  if (p.x === oldX) p.vx = 0
  for (const [x, y, width] of Math.abs(p.z) < 14 ? walls : []) {
    if (oldY <= y || p.x + 8 <= x || p.x - 8 >= x + width) continue
    p.x = oldX < x ? x - 8 : x + width + 8
    p.vx = 0
  }
  let support = walls === villageWalls ? street(p.x) : floor
  if (p.ground && walls === villageWalls && oldY >= street(oldX) - 0.01)
    p.y = support
  for (const [x, y, width] of Math.abs(p.z) < 14 ? walls : [])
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
    p.step += Math.hypot(p.x - oldX, p.vz * dt)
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
const villageWalls = walls
export const cover = [230, 485, 745, 980, 1240, 1420]
const debris = [
  [600, 256, 48],
  [1090, 256, 48],
]
const obstacles = [...debris, ...cover.map((x) => [x - 28, 255, 56])]
export const beams = posts
export function watch() {
  return { state: 'patrol', heat: 0, wait: 0, target: 0, eye: 0, hidden: false }
}
export function scan(ai, p, time, dt, guard) {
  const origin =
    guard?.post ??
    beams.reduce((a, b) => (Math.abs(a - p.x) < Math.abs(b - p.x) ? a : b))
  ai.eye = origin
  const sweep = origin + Math.sin(time * 1.25 + origin) * 230
  ai.target =
    guard?.hunt && ai.state === 'patrol'
      ? guard.hunt.x
      : ai.state === 'alarm'
        ? p.x
        : ai.state === 'search'
          ? ai.target
          : sweep
  const [eye, top] = guard?.lens ?? [origin, 54]
  const head = p.y - (p.crouch ? 23 : 38)
  const depth = (head - top) / (floor - top)
  const inBeam = Math.abs(p.x - (eye + (ai.target - eye) * depth)) < 103 * depth
  // Project the sightline at each wall or stone between the sensor and the head.
  const blocked =
    Math.abs(p.z || 0) < 20 &&
    obstacles.some(([x, y, w]) => {
      const edge = clamp(p.x, x, x + w)
      if (edge === p.x) return head >= y
      return (
        (p.x - edge) * (eye - edge) < 0 &&
        head + ((top - head) * (edge - p.x)) / (eye - p.x) >= y
      )
    })
  ai.hidden = blocked
  const moving = Math.hypot(p.vx, p.vz || 0) > 6 || !p.ground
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

export class World {
  constructor(stage, emit) {
    this.emit = emit
    this.time = 0
    this.town = settlement(stage)
    this.people = population()
    if (stage >= 8) for (const a of this.people.city) a.active = false
    this.fleet = fleet()
    this.fx = weather()
    this.crowd = throng()
    this.port = port()
    this.ward = district()
    this.invasion = stage === 6 ? durations.arrival : 0
    if (stage === 6) {
      for (const a of this.people.villagers) {
        a.x = a.refuge
        a.active = false
      }
      for (const a of this.fleet.ships) {
        a.drop = 1
        a.x = a.port + (this.invasion - a.delay - 8) * 10
        a.cargo.clock = this.invasion - a.delay - 6.7
        a.cargo.steps = Math.floor(a.cargo.clock / 1.8 + 0.2)
        a.cargo.x = a.port + Math.sin(13.4) * 4 + 7 * a.cargo.clock
      }
    }
    this.lens = { x: 320, y: 180, zoom: 1 }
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
          : [3268, 3560]
    this.walls = this.room ? [] : stage < 7 ? walls : debris
    if ([0, 1, 2, 7, 8].includes(stage)) this.bounds[1] = stages[stage][1] + 66
    this.maxCam = this.room ? 0 : stage < 7 ? 1280 : stage < 10 ? 2160 : 2960
    this.p = player(stages[stage][0])
    directPlayer(this, 0)
    if (stage === 6) this.p.face = -1
    this.cam = clamp(this.p.x - 300, 0, this.maxCam)
    for (const g of this.fleet.guards) {
      g.sensor = watch()
      g.sensor.eye = g.sensor.target = g.post
    }
    this.ai = this.fleet.guards[0].sensor
    this.cut = ''
    this.line = -1
    this.elapsed = 0
    this.fade = 0.36
    this.girl = this.p.x - 40
    this.note = this.activity = null
    if (stage === 9) this.people.cast.daughter.x = this.girl
    this.finished = stage === 11
    this.direction = null
    this.inside = this.room
    this.actorX = this.p.x
    this.actorY = this.p.y
  }
  get breakTime() {
    return markers.mages
  }
  get impactTime() {
    return markers.crush
  }
  get struggle() {
    return this.elapsed > 5 && this.elapsed < 10
      ? Math.sin(((this.elapsed - 5) * Math.PI) / 5) *
          (0.46 + 0.15 * Math.sin(this.elapsed * 5))
      : 0
  }
  strike(x, y, k) {
    shock(this, x, y, k)
    this.emit('tread', { x, y, k })
  }
  get near() {
    return this.p.ground && Math.abs(this.p.x - stages[this.stage][1]) <= 44
  }
  get extra() {
    if (!this.p.ground) return null
    if (
      this.stage < 2 &&
      !this.people.dog.called &&
      Math.abs(this.p.x - this.people.dog.x) < 56
    )
      return [
        'Флок • Сюда, дружок! Отдай ей ленту.',
        'Flock • Over here! Give her back the ribbon.',
        'whistle',
        'Свистнуть',
        'Whistle',
      ]
    if (this.stage < 3 && !this.town.sprout && Math.abs(this.p.x - 1130) < 40)
      return [
        'Чародей • Приложи ладонь к коре. Слышишь, как под ней бежит вода?',
        'Mage • Put your palm against the bark. Can you hear the water running beneath it?',
        'branch',
        'Коснуться ветки',
        'Touch the branch',
      ]
    if (this.room && Math.abs(this.p.x - 425) < 33)
      return ['Дедушка тихо дышит.', 'Grandfather breathes softly.']
    if (this.stage < 3 && Math.abs(this.p.x - 645) < 33)
      return [
        'На колодце вырезана развилка, как на моём воротнике.',
        'The well bears the same forked branch as my collar.',
      ]
    if (
      this.stage === 7 &&
      !this.people.cast.child.rescued &&
      Math.abs(this.p.x - 860) < 35
    )
      return [
        'Флок • Выходите за мной, пока он отвернулся!',
        'Flock • Follow me while it looks away!',
        'rescue',
        'Позвать ребёнка',
        'Call the child',
      ]
  }
  advance() {
    const prev = this.stage,
      next = prev + 1
    const old = this.p,
      cam = this.cam,
      girl = this.girl
    this.start(next)
    if (prev === 6) this.fade = 1.1
    if (![2, 4, 6, 9].includes(prev)) {
      this.p = old
      old.vx = 0
      this.cam = cam
      this.fade = 0
      if (next === 6) this.p.face = -1
      this.girl = next === 9 ? this.people.cast.daughter.x : girl
    }
    if (next === 1)
      this.departure = { x: this.p.x + 30, y: this.p.y - 18, time: this.time }
    if (next === 3) this.cinematic('welcome')
    if (next === 9) this.p.x = 1883
    this.emit('save', snapshot(next))
  }
  cinematic(id) {
    this.cut = id
    this.elapsed = 0
    this.p.vx = 0
    if (id !== 'door') this.emit(id)
  }
  interact() {
    if (this.cut) return
    this.p.vz = 0
    if (this.note) {
      this.note = this.activity = null
      return
    }
    if (this.stage === 0 && this.near && this.line < 0) {
      this.cinematic('letter')
      return
    }
    if (this.line < 0 && !this.near) {
      this.note = this.extra
      if (this.note) {
        this.p.vx = 0
        this.activity = this.note[2]
        if (this.activity === 'whistle') {
          this.people.dog.called = true
          this.emit('whistle')
        } else if (this.activity === 'branch') {
          this.p.face = this.p.x < 1130 ? 1 : -1
          this.town.sprout = { time: this.time }
          this.emit('roots')
        } else if (this.activity === 'rescue') {
          this.people.cast.child.rescued = true
        } else this.emit('use')
      }
      return
    }
    const jar =
      (this.stage === 1 && this.line === 1) ||
      (this.stage === 3 && this.line === 0)
    this.emit(jar ? 'jar' : this.stage === 5 ? 'bucket' : 'use')
    this.p.vx = 0
    this.p.face = 1
    if ([2, 4, 6].includes(this.stage) && this.line < 0) {
      this.entry = { x: this.p.x, z: this.p.z }
      this.cinematic('door')
      return
    }
    if (script[this.stage]?.[++this.line]) return
    this.line = -1
    const id = {
      5: 'arrival',
      6: 'crush',
      7: 'mages',
      8: 'farewell',
      9: 'river',
      10: 'end',
    }[this.stage]
    if (id) this.cinematic(id)
    else this.advance()
  }
  update(dt, held, pressed) {
    if (this.finished) return
    this.simulate(dt, held, pressed)
    weatherStep(this, dt)
    machines(this, dt)
    performanceCues(this)
    cameraStep(this, dt)
    throngStep(this, dt)
    portStep(this, dt)
    districtStep(this, dt)
    residents(this, dt)
    if (
      this.cut === 'escape' ||
      this.stage >= 7 ||
      (this.cut === 'crush' && this.elapsed >= this.impactTime)
    ) {
      for (const a of this.town.buildings)
        if (a.x < harbor.shore)
          a.damage = Math.max(a.damage, a.x === 1280 ? 2 : 1)
    }
    directPlayer(this, dt)
  }
  simulate(dt, held, pressed) {
    this.time += dt
    this.fade = Math.max(0, this.fade - dt)
    if (this.cut) {
      if (this.cut === 'door') {
        this.elapsed += dt
        if (
          (this.elapsed >= 0.2 && this.elapsed - dt < 0.2) ||
          (this.elapsed >= 1.4 && this.elapsed - dt < 1.4)
        )
          this.emit('hatch')
        const k = Math.min(1, this.elapsed / 0.95)
        const dest = this.stage === 4 ? 570 : 1311
        this.p.x = this.entry.x + (dest - this.entry.x) * k
        this.p.z = this.entry.z + (-43 - this.entry.z) * k
        this.p.vx = 64
        if (this.elapsed >= 1.75) {
          this.p.z = this.p.vx = this.p.vz = 0
          this.cut = ''
          if (this.stage === 6) {
            this.line = 0
            this.p.x = 1280
          } else this.advance()
          this.fade = 0.26
        }
        return
      }
      const last = this.elapsed
      this.elapsed += dt
      events(this, last, dt)
      if (this.elapsed >= durations[this.cut]) {
        if (this.cut === 'letter') {
          this.cut = ''
          this.line = 0
          this.p.face = 1
        } else if (this.cut === 'welcome') {
          this.cut = ''
          this.p.vx = 0
        } else if (this.cut === 'crush') {
          this.p.x = 1264
          this.p.face = 1
          this.cinematic('escape')
        } else if (this.cut === 'caught') this.start(7)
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
      // Keep each search at its own watchtower when two cones overlap.
      let priority = -Infinity
      for (const guard of this.fleet.guards) {
        const ai = guard.sensor,
          previous = ai.state
        if (scan(ai, this.p, this.time, dt, guard)) {
          this.ai = ai
          this.cinematic('caught')
          break
        }
        if (previous !== ai.state && ai.state === 'alert')
          this.emit('servo', { x: ai.eye })
        if (previous !== ai.state && ai.state === 'alarm') this.emit('alarm')
        const score = ai.heat * 10000 - Math.abs(guard.post - this.p.x)
        if (score > priority) {
          this.ai = ai
          priority = score
        }
      }
    }
    if (this.stage === 9)
      this.girl += clamp(this.p.x - 36 - this.girl, -180 * dt, 180 * dt)
  }
}
