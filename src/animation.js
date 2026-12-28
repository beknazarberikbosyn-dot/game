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
const palettes = [
  ['166956', '51a76b', 1, 1],
  ['972f41', 'f3bb85', 1.26, 1.06],
  ['484868', '90a5ac', 1.19, 1.18],
  ['7e3927', 'c48042', 1.27, 1.28],
  ['365477', '83b5ce', 0.83, 0.88],
  ['1c4847', '7bbd72', 1.45, 1.05],
  ['6e4324', 'c58b41', 1.2, 1.12],
  ['843036', 'e7aa58', 1.11, 1.32],
  ['405774', '92b0bf', 0.78, 0.9],
  ['473642', '99604c', 1.35, 1.38],
  ['744754', 'e0b990', 1.08, 0.98],
  ['214552', '6da291', 1.32, 0.93],
  ['343153', '68a67e', 1.37, 1.17],
  ['994032', 'f6c270', 1.19, 1],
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
    ...entity(
      id,
      x,
      y,
      16,
      Math.round(palettes[type][2] * 42),
      'ground',
      'talk',
    ),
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
  if (moving) a.phase += (abs(a.vx) * dt * PI) / (run ? 22 : 15)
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
        : abs(a.vx) > 121
          ? 'run'
          : abs(a.vx) > 2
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

export function drawActor(c, img, a, item) {
  if (!a.active || a.pose.step === undefined) return
  const i = a.type,
    [cloth, trim, h, wide] = palettes[i],
    q = a.pose,
    t = a.age
  const ink = '23192a',
    skin = 'ffb779'
  const box = (x, y, w, b, color) => {
    c.fillStyle = '#' + color
    c.fillRect(round(x), round(y), w, b)
  }
  const stroke = (color, size, ...points) => {
    c.beginPath()
    for (let j = 0; j < points.length; j += 2)
      c.lineTo(round(points[j]), round(points[j + 1]))
    c.strokeStyle = '#' + color
    c.lineWidth = size
    c.stroke()
  }
  c.save()
  c.translate(round(a.x), round(a.y))
  c.scale(a.face, 1)
  c.lineCap = c.lineJoin = 'round'
  if (q.back) {
    c.translate(0, round(sin(q.back) * 9))
    c.rotate(q.back)
  }
  const hip = round(-13 * h + q.squat * 0.68 - q.lift),
    chest = round(hip - 13 * h + q.squat * 0.32)
  const neck = round(q.lean),
    belt = round(7 * wide),
    skirt = [1, 4, 5, 10, 12, 13].includes(i)
  for (const side of [1, -1]) {
    const foot = q.step * side,
      y = -3 - Math.max(0, q.heel * side) - q.knee * (side > 0 ? 1 : 0.2)
    const knee = foot * 0.45 + q.squat * 0.38 + q.knee + abs(q.heel) * 0.48
    const leg = [2 * side, hip, knee, (hip + y) / 2, foot, y]
    stroke(ink, 7, ...leg)
    stroke(side === 1 ? '382339' : '583641', 4, ...leg)
    stroke(ink, 5, foot - 1, y, foot + 3, y)
    stroke('a45430', 2, foot, y - 1, foot + 3, y - 1)
  }
  const arm = (side) => {
    const dx = neck - 3 * side,
      dy = chest + 4
    const held = item && side === 1
    const hand =
      dx - q.swing * side * (held ? 0.18 : 1) + (held ? 11 : q.reach) + 2
    const y = dy + 10 * h - (held ? 5 : q.raise) - abs(q.swing) * 0.35
    const arm = [dx, dy, dx + (hand - dx) * 0.4 - 2, (y + dy) / 2 + 3, hand, y]
    stroke(ink, 7, ...arm)
    stroke(side === 1 ? cloth : '412736', 5, ...arm)
    stroke(side === 1 ? trim : cloth, 2, ...arm)
    box(hand - 2, y - 2, 5, 5, ink)
    box(hand - 1, y - 2, 4, 4, skin)
    if (held) {
      if (item === 'jar') {
        box(hand, y - 5, 3, 3, '72382d')
        box(hand - 2, y - 3, 7, 8, ink)
        box(hand - 1, y - 2, 5, 6, '65c3ae')
        box(hand, y - 2, 1, 4, 'ffebb5')
      }
      if (item === 'bucket' || item === 'basket') {
        stroke('482e26', 2, hand - 5, y + 5, hand, y, hand + 6, y + 5)
        box(hand - 6, y + 4, 13, 9, '713729')
        for (let j of [5, 10]) box(hand - 6, y + j, 13, 2, 'dba252')
        if (item === 'basket')
          for (let j of [-4, 0, 3]) box(hand + j, y + 2, 3, 3, 'ed7c36')
      }
      if (item === 'letter') {
        box(hand, y - 4, 10, 7, 'ffdf92')
        box(hand + 4, y - 1, 3, 3, 'b14432')
      }
      if (item === 'hoe') {
        stroke('85442d', 3, hand + 4, -3, hand - 5, y - 9)
        stroke('443641', 4, hand + 2, -3, hand + 9, -3)
      }
    }
  }
  arm(-1)
  const hem = skirt ? -5 : hip + 4
  for (let y = chest; y < hem; y++) {
    const r = (y - chest) / (hem - chest),
      x = round(neck * (1 - r)),
      b = belt - 2 + round(r * (skirt ? 5 : 3))
    box(x - b, y, b * 2, 1, ink)
    box(x - b + 1, y, b * 2 - 2, 1, cloth)
    box(x + 1, y, b - 3, 1, trim)
  }
  box(-belt, hem - 3, belt * 2, 1, 'facb74')
  box(-belt, hip - 3, belt * 2, 3, '4a2630')
  box(2, hip - 3, 3, 3, 'f5bf66')
  if (i === 11 || i === 9) {
    box(neck - 11, chest + 1, 7, 13, '44262b')
    box(neck - 10, chest + 2, 5, 9, 'a15c36')
  }
  if (i === 0) {
    for (let j = 0; j < 17; j++) {
      const y =
        chest +
        1 +
        j * (0.49 - q.flutter * 0.7) +
        sin(t * (5 + q.flutter * 9) - j * 0.31) * j * 0.15
      box(neck - 6 - j, y, 2, 5, 'a32032')
      box(neck - 6 - j, y, 2, 2, 'fb5835')
    }
    box(neck - 7, chest, 15, 4, 'd53531')
    box(neck - 6, chest, 14, 1, 'ff9653')
  }
  c.save()
  c.translate(neck + round(q.turn), chest + round(q.head) - 1)
  c.drawImage(img.profiles, i * 32, 0, 32, 32, -16, -26, 32, 32)
  const e = a.emotion,
    blink = (t + i * 0.37) % 3.67 < 0.12
  const sad = ['sad', 'worry', 'cry', 'pain'].includes(e),
    alarm = ['fear', 'surprise'].includes(e)
  const eyeY = -8 + (q.head > 1 ? 1 : 0)
  box(3, eyeY, 4, alarm ? 5 : 4, 'ffe4b3')
  box(4 + round(q.turn / 2), eyeY, 2, 4, ink)
  box(5, eyeY, 1, 1, 'fff4cd')
  if (blink || e === 'pain' || e === 'cry' || a.state === 'down') {
    box(3, eyeY, 4, 5, 'f3a66b')
    box(3, eyeY + 2, 4, 1, ink)
  }
  stroke(
    ink,
    1,
    2,
    eyeY - (alarm ? 3 : 1) + (sad ? 2 : 0),
    6,
    eyeY - (sad ? 2 : e === 'angry' ? 0 : alarm ? 3 : 1),
  )
  const open =
    (a.speaking || a.state === 'talk' || a.state === 'bedTalk') &&
    sin(t * 21) > -0.3
  box(5, -3, 3, open || alarm ? 2 : 1, '592737')
  if (sad) box(4, -2, 1, 1, ink)
  if (e === 'smile') box(4, -4, 2, 1, ink)
  if (e === 'cry') box(3, -4 + (Math.floor(t * 6) % 7), 2, 3, '8de0e4')
  c.restore()
  arm(1)
  c.restore()
}
