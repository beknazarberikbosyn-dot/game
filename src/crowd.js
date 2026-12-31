import { actor, animate, drawActor } from './animation.js'
import { street, harbor } from './settlement.js'
const { sin, floor, abs, PI, sign } = Math
const hash = (n) => {
  const x = sin(n * 127.1 + 311.7) * 43758.5453
  return x - floor(x)
}
const kinds = [
  'farmer',
  'weaver',
  'child',
  'merchant',
  'elder',
  'traveller',
  'smith',
  'mother',
  'child',
  'warden',
]
export const cries = [
  ['Бегите! Они идут по домам!', 'Run! They’re walking through the houses!'],
  [
    'Где мой сын?! Кто видел моего сына?',
    'Where’s my son?! Has anyone seen him?',
  ],
  ['К реке! Там лодки!', 'To the river! There are boats!'],
  ['Брось мешок, живее!', 'Leave the sack, hurry!'],
  ['Не смотри назад!', 'Don’t look back!'],
  ['Помогите! Там люди под крышей!', 'Help! There are people under the roof!'],
  ['Держись за мой рукав!', 'Hold on to my sleeve!'],
  ['Он поворачивается! Ложись!', 'It’s turning! Get down!'],
]
export const pleas = [
  ['Пустите! У меня ребёнок!', 'Let us on! I have a child!'],
  ['Там ещё есть место, я вижу!', 'There’s still room, I can see it!'],
  ['Не толкайтесь, сорвёмся!', 'Stop pushing, we’ll fall!'],
  ['Возьмите хотя бы детей!', 'At least take the children!'],
]
export function throng() {
  return {
    scene: '',
    list: Array.from({ length: 30 }, (_, i) => ({
      ...actor('runner' + i, kinds[i % kinds.length], 0, 288),
      active: false,
      trip: 0,
      wait: 0,
      act: 'run',
      next: 1,
      lane: i % 5 === 0 ? 5 : -2 - (i % 4) * 2,
      dir: 1,
    })),
  }
}
// How many people the current scene needs and which way they run.
function demand(w) {
  const { stage: s, cut, elapsed: u, inside } = w
  if (inside) return null
  if (cut === 'arrival')
    return w.invasion > 2.6
      ? {
          id: 'flight',
          count: (w.invasion - 2.6) * 5,
          right: 0.35,
          doors: true,
        }
      : null
  if (cut === 'escape')
    return { id: 'escape', count: u < 6.6 ? 9 : 27, right: 1 }
  if (cut === 'river')
    return u < 11 ? { id: 'pier', count: 30, right: u < 2.5 ? 1 : 0 } : null
  if (s === 6) return { id: 'home', count: 24, right: 0.72 }
  if (s === 7 && cut !== 'mages') return { id: 'road', count: 17, right: 0.88 }
  // The road empties while the mages hold it.
  if (s === 8 || cut === 'mages')
    return { id: 'late', count: cut ? 0 : 5, right: 1 }
  if (s === 9) return { id: 'pier', count: 30, right: 1 }
  return null
}
function enter(w, a, i, plan, fresh) {
  const n = i + ++a.trip * 31 + w.stage * 7
  a.struck = a.pinned = false
  a.active = true
  a.opacity = 1
  a.dir = hash(n) < plan.right ? 1 : -1
  a.pace = 92 + hash(n + 5) * 62
  if (kinds[i % 10] === 'elder') a.pace = 74
  a.item = a.type === 7 && hash(n + 9) < 0.6 ? 'basket' : null
  a.act = 'run'
  a.wait = 0
  a.next = 0.6 + hash(n + 2) * 4
  a.slot = null
  const behind = a.dir > 0 ? w.cam - 30 : w.cam + 670
  a.x = fresh
    ? w.cam - 110 + hash(n + 3) * 860
    : behind - a.dir * hash(n + 4) * 190
  if (plan.doors) {
    const near = w.town.buildings.filter(
      (b) => b.type < 10 && b.x < 1500 && abs(b.x - w.cam - 320) < 420,
    )
    if (near.length) {
      const b = near[floor(hash(n + 6) * near.length)]
      a.x = b.x
      b.door = 1
    }
  }
  // Most of the harbour crowd is already packed against the gangway.
  if (plan.id === 'pier') {
    a.slot =
      i < 13
        ? harbor.gangway - 68 + i * 4.6 + hash(i) * 4
        : harbor.quay - 20 + (i - 13) * 6.4
    if (fresh && i < 24) a.x = a.slot
  }
}
function mishap(a, i) {
  const luck = hash(i * 3 + a.trip * 17 + floor(a.age * 10))
  a.next = 1.4 + luck * 4.2
  if (luck < 0.25) [a.act, a.wait] = ['down', 1.05]
  else if (luck < 0.45) [a.act, a.wait] = ['surprise', 0.6]
  else if (luck < 0.6) [a.act, a.wait] = ['fear', 0.8]
  else if (luck < 0.7) [a.act, a.wait] = ['wave', 0.9]
}
// Progress of a leap over a wall, zero on open ground.
function vault(w, a) {
  for (const [x, , width] of w.walls) {
    const jump = (a.x - x + 34) / (width + 68)
    if (jump > 0 && jump < 1) return jump
  }
  return 0
}
export function throngStep(w, dt) {
  const crowd = w.crowd,
    plan = demand(w)
  const fresh = !!plan && plan.id !== crowd.scene && plan.id !== 'flight'
  if (fresh || !plan)
    for (const a of crowd.list)
      if (!plan || plan.id !== 'late') a.active = false
  crowd.scene = plan?.id ?? ''
  if (!plan) return
  const ash = w.stage >= 7
  for (const [i, a] of crowd.list.entries()) {
    if (!a.active) {
      if (i < plan.count && !(plan.id === 'pier' && w.cut))
        enter(w, a, i, plan, fresh)
      if (!a.active) continue
    }
    if ((a.struck || a.pinned) && !w.cut && abs(a.x - w.cam - 320) < 650) {
      a.vx = 0
      animate(a, a.struck ? 'down' : 'fear', 'fear', dt)
      continue
    }
    a.pinned = a.struck = false
    if (plan.id === 'pier' && !plan.right) {
      a.dir = -1
      a.slot = null
    }
    a.wait -= dt
    a.next -= dt
    // Children keep hold of the adult in front of them.
    const adult = i % 10 === 2 || i % 10 === 8 ? crowd.list[i - 1] : null
    if (adult?.active && a.slot === null) {
      a.dir = adult.dir
      a.act = adult.act === 'down' ? 'fear' : adult.act
      a.wait = adult.wait
      const gap = adult.x - adult.dir * 14 - a.x
      a.vx = abs(gap) > 60 ? adult.vx : adult.vx + gap * 3
      a.x += a.vx * dt
    } else {
      if (vault(w, a)) a.act = 'run'
      else if (a.wait <= 0) {
        if (a.act === 'down') [a.act, a.wait] = ['hurt', 0.35]
        else a.act = 'run'
      }
      const lit =
        w.stage === 7 &&
        !w.cut &&
        i % 4 &&
        w.fleet.guards.some((g) => abs(g.sensor.target - a.x) < 92)
      if (lit) [a.act, a.wait] = ['hide', 0.12]
      else if (a.act === 'run' && w.fx.shock > 0.55 && i % 3 === 0)
        [a.act, a.wait] = ['hide', 0.45]
      else if (
        a.next <= 0 &&
        a.act === 'run' &&
        a.slot === null &&
        w.cut !== 'river'
      )
        mishap(a, i)
      a.vx = a.act === 'run' ? a.dir * a.pace : 0
      if (a.slot !== null) {
        const gap = a.slot - a.x
        if (abs(gap) < 4) {
          // Shoving in the queue: short surges, raised arms, no free step.
          a.vx = 0
          a.x = a.slot + sin(w.time * 5 + i * 2) * 1.6
          a.dir = 1
          const mood = floor(w.time * 0.55 + i * 0.71) % 4
          a.act = ['fear', 'wave', 'point', 'talk'][mood]
          a.wait = 0.1
        } else {
          a.act = 'run'
          a.vx = sign(gap) * a.pace
          a.dir = sign(gap)
        }
      }
      a.x += a.vx * dt
    }
    if (a.x < w.cam - 240 || a.x > w.cam + 880) {
      a.active = false
      continue
    }
    if (a.vx) a.face = sign(a.vx)
    else if (a.act === 'surprise') a.face = -a.dir
    else a.face = a.dir
    a.y = (ash ? 288 : street(a.x)) + a.lane
    const jump = vault(w, a)
    if (jump) a.y -= 50 * sin(PI * jump)
    const step = floor(a.phase / PI)
    if (a.vx && step !== a.lastStep && i % 3 === 0) {
      a.lastStep = step
      if (abs(a.x - w.p.x) < 210) w.emit('foot', { x: a.x })
    }
    const pose = jump ? (jump < 0.5 ? 'jump' : 'fall') : a.act
    animate(a, pose, a.act === 'talk' ? 'angry' : 'fear', dt)
  }
}
export function drawThrong(c, images, w, front) {
  // Nobody covers Flock while a scene is about him.
  const solo =
    (w.cut === 'escape' && w.elapsed < 7) ||
    w.cut === 'river' ||
    (w.stage === 9 && w.line >= 0)
  for (const a of w.crowd.list)
    if (
      a.active &&
      (a.lane > w.p.z && !solo) === front &&
      abs(a.x - w.cam - 320) < 350
    )
      drawActor(c, images, a, a.item)
}
