import { figure, cel } from './figure.js'
// Character joints are local to the feet. Positive X points towards the nose.
export const types = [
  'flock',
  'mother',
  'grandfather',
  'apothecary',
  'daughter',
  'mage',
  'farmer',
  'merchant',
  'child',
  'smith',
  'elder',
  'traveller',
  'warden',
  'weaver',
]
const heights = [
  1, 1.26, 1.19, 1.27, 0.83, 1.45, 1.2, 1.11, 0.78, 1.35, 1.08, 1.32, 1.37,
  1.19,
]
export function entity(
  id,
  x,
  y,
  width,
  height,
  collision = 'none',
  interaction = 'none',
) {
  return {
    id,
    x,
    y,
    vx: 0,
    vy: 0,
    width,
    height,
    collision,
    interaction,
    state: 'idle',
    active: true,
    anim: 0,
  }
}
export function actor(id, kind, x, y) {
  const type = types.indexOf(kind)
  return {
    ...entity(id, x, y, 16, Math.round(heights[type] * 42), 'ground', 'talk'),
    type,
    face: 1,
    emotion: 'neutral',
    phase: 0,
    age: 0,
    stateTime: 0,
    pose: {},
    look: 0,
  }
}
const { sin, cos, abs, PI, round } = Math
export function animate(a, next, emotion, dt) {
  if (a.state !== next) {
    a.state = next
    a.stateTime = 0
  }
  a.age += dt
  a.stateTime += dt
  a.emotion = emotion
  const t = a.stateTime,
    moving = next === 'walk' || next === 'run',
    run = next === 'run'
  if (moving)
    a.phase += (Math.hypot(a.vx, a.vz || 0) * dt * PI) / (run ? 22 : 15)
  a.anim = moving ? a.phase : t
  const swing = moving ? sin(a.phase) : 0,
    breath = sin(a.age * 3.1 + a.type)
  let squat = 0,
    lift = 0,
    lean = 0,
    head = 0,
    reach = 0,
    raise = 0,
    turn = 0,
    back = 0
  let step = swing * (run ? 10 : 6),
    knee = 0
  const pulse = sin(t * 5)
  if (moving) {
    lift = abs(cos(a.phase)) * (run ? 3 : 1.5)
    lean = run ? 4 : 1
  }
  switch (next) {
    case 'idle': {
      const shift = Math.max(0, sin(a.age * 1.4) - 0.4)
      raise = shift * 8
      turn = sin(a.age * 0.87)
      lean = shift * 2
      break
    }
    case 'look':
      head = -2
      turn = sin(t * 3) * 2
      break
    case 'takeoff':
      lift = 3
      lean = 3
      raise = 6
      break
    case 'jump':
      knee = 7
      step = 6
      raise = 10
      lean = 3
      break
    case 'fall':
      step = -6
      raise = 14
      head = -2
      break
    case 'land':
      squat = 6 * (1 - t / 0.16)
      lean = 3
      break
    case 'hide':
    case 'crouch':
      squat = next === 'hide' ? 17 : 14
      lean = 4
      head = 2
      raise = 7
      break
    case 'carry':
    case 'interact':
      lean = 2
      reach = 8
      raise = 6 + pulse
      break
    case 'talk':
      reach = 5 + pulse * 3
      raise = 5 + cos(t * 7) * 3
      head = pulse
      break
    case 'listen':
      turn = 1
      head = sin(t * 4) * 1.3
      break
    case 'point':
      reach = 12
      raise = 14
      lean = 2
      break
    case 'surprise':
      head = -3
      lean = -3
      raise = 5
      break
    case 'fear':
      lean = -4
      raise = 13
      reach = 5
      head = -2 + sin(t * 21)
      break
    case 'cry':
      head = 3
      lean = 4
      squat = 11
      reach = 4
      raise = 16 + sin(12 * t)
      break
    case 'grieve':
      squat = 13
      lean = 6
      head = 4
      raise = 2
      break
    case 'swim':
      squat = 8
      lean = 7
      step = sin(t * 8) * 6
      reach = 8 + 6 * pulse
      raise = 6 + 5 * cos(t * 5)
      break
    case 'exhausted':
      lean = 5
      head = 3
      squat = 4 - breath * 2
      break
    case 'hurt':
      lean = -4
      head = 3
      squat = 6
      raise = 8
      break
    case 'bedTalk':
      back = -1.34 + 0.036 * pulse
      head = pulse
      raise = 7 + 2 * pulse
      break
    case 'down':
      back = -PI / 2
      head = 3
      break
    case 'crawl':
      // On hands and knees, one arm at a time.
      back = 0.98 + 0.05 * sin(t * 4.4)
      squat = 3
      step = -4 + sin(t * 4.4) * 5
      reach = -6 + 5 * sin(t * 4.4)
      raise = -3
      head = -2
      break
    case 'sit':
      squat = 9
      step = 2
      raise = 3
      knee = 4
      break
    case 'work':
      lean = 5 + 3 * pulse
      head = 3
      squat = 4 + 4 * pulse
      raise = 9 - 7 * pulse
      reach = 8
      break
    case 'cast':
      raise = 19 + 2 * pulse
      reach = 10
      lean = -2
      head = -2
      break
    case 'wave':
      raise = 19
      reach = 7 + pulse * 4
      break
  }
  const target = {
    squat,
    lift: lift + breath * 0.7,
    lean,
    head,
    reach,
    raise,
    turn,
    back,
    step,
    knee,
    swing: swing * (run ? 10 : 6),
    flutter: Math.min(1, abs(a.vx) / 180),
    heel: moving ? cos(a.phase) * (run ? 7 : 4) : 0,
  }
  for (const k in target) {
    const old = a.pose[k] ?? target[k]
    const rate =
      k === 'back'
        ? 5
        : k === 'step' || k === 'heel'
          ? 45
          : next === 'land'
            ? 36
            : 16
    a.pose[k] = old + (target[k] - old) * (1 - Math.exp(-rate * dt))
  }
}

export function directPlayer(w, dt) {
  const a = w.p
  let state = !a.ground
    ? a.vy < 0
      ? a.air < 0.085
        ? 'takeoff'
        : 'jump'
      : 'fall'
    : a.land > 0
      ? 'land'
      : a.crouch
        ? w.ai.hidden
          ? 'hide'
          : 'crouch'
        : Math.hypot(a.vx, a.vz || 0) > 121
          ? 'run'
          : Math.hypot(a.vx, a.vz || 0) > 2
            ? 'walk'
            : w.stage >= 7
              ? 'exhausted'
              : a.age % 8 > 5
                ? 'look'
                : 'idle'
  let emotion = w.stage >= 7 ? 'sad' : w.stage === 6 ? 'fear' : 'neutral'
  if (w.line >= 0 || w.note) {
    state = 'listen'
    emotion = w.stage >= 6 ? 'worry' : 'neutral'
  }
  if (w.cut === 'caught') {
    state = w.elapsed < 0.35 ? 'hurt' : 'down'
    emotion = 'pain'
  }
  if (w.direction) {
    state = w.direction[0]
    emotion = w.direction[1]
  }
  animate(a, state, emotion, dt)
}

// Running crowd members share one bounded sheet per outfit. Dialogue,
// carried objects and special gestures still use the live joints.
const sheets = new Map()
function cachedPose(c, a) {
  const moving = a.state === 'run' || a.state === 'walk'
  const count = moving ? 32 : 12
  const phase = moving ? a.phase / (2 * PI) : a.age * 0.8
  const frame = Math.floor((phase % 1) * count)
  const key = a.type + ':' + a.state
  if (!sheets.has(key)) {
    const sheet = document.createElement('canvas')
    sheet.width = 112 * count
    sheet.height = 96
    sheets.set(key, { sheet, ready: new Set() })
  }
  const { sheet, ready } = sheets.get(key)
  if (!ready.has(frame)) {
    const pen = sheet.getContext('2d')
    pen.setTransform(1, 0, 0, 1, 112 * frame + 53, 88)
    figure(
      pen,
      a.type,
      a.state,
      (frame / count) * (moving ? PI / 4 : 1.25),
      (frame / count) * 2 * PI,
      moving ? {} : a.pose,
      '',
      a.emotion,
    )
    ready.add(frame)
  }
  c.drawImage(sheet, frame * 112, 0, 112, 96, -53, -88, 112, 96)
}
export function drawActor(c, img, a, item) {
  if (!a.active || a.pose.step === undefined) return
  const q = a.pose,
    state = a.state
  const scale = a.height / 71
  c.save()
  c.translate(round(a.x), round(a.y))
  c.scale(a.face, 1)
  if (q.back) {
    c.translate(0, round(sin(q.back) * 9))
    c.rotate(q.back)
  }
  c.scale(scale, scale)
  if (
    a.type &&
    !item &&
    (state === 'run' ||
      state === 'walk' ||
      a.id.startsWith('ward') ||
      (a.id.startsWith('runner') &&
        ['hide', 'fear', 'down'].includes(state) &&
        a.stateTime > 0.25))
  )
    cachedPose(c, a)
  else if (
    !a.type &&
    !a.rear &&
    !a.vz &&
    !item &&
    ['run', 'walk', 'jump', 'fall', 'land'].includes(state)
  ) {
    const moving = state === 'run' || state === 'walk'
    cel(
      c,
      img,
      0,
      state,
      moving
        ? (a.phase / (2 * PI)) % 1
        : a.stateTime / (state === 'land' ? 0.16 : 0.36),
    )
  } else
    figure(
      c,
      a.type,
      state,
      a.age,
      a.phase,
      {
        ...q,
        rear: a.rear,
        vertical: a.rear || Math.abs(a.vz || 0) > Math.abs(a.vx),
      },
      item,
      a.emotion,
    )
  c.restore()
}
