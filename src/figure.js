// Both ages of Flock and the supporting cast use a 72 px skeleton.
// Coordinates are relative to the feet. No scaling of bones during a strike.
const { sin, cos, hypot, PI, round, max, min } = Math
export const unit = (x) => max(0, min(1, x))
export const smooth = (x) => unit(x) ** 2 * (3 - 2 * unit(x))
export function bend(x, y, dx, dy, size, sign) {
  const d = hypot(dx, dy)
  if (!d)
    return [
      [x + sign * size, y],
      [x, y],
    ]
  const span = min(d, size * 2)
  const offset = sign * Math.sqrt(max(0, size * size - (span * span) / 4))
  return [
    [
      x + (dx * span * 0.5 + dy * offset) / d,
      y + (dy * span * 0.5 - dx * offset) / d,
    ],
    [x + (dx * span) / d, y + (dy * span) / d],
  ]
}
export function grip(phase) {
  return [
    22,
    -2 - 12 * sin(PI * unit(phase)) + 17 * smooth((phase - 0.6) / 0.36),
  ]
}
const ink = '#10131f',
  gold = '#db9751',
  rim = '#ffdb95',
  leather = '#673929'
const fabrics = [
  ['#163c42', '#29716a', '#86b79a'],
  ['#532232', '#9a3a42', '#e6ac7e'],
  ['#282636', '#555570', '#b5ab98'],
  ['#352735', '#884532', '#dca160'],
  ['#26324d', '#416180', '#e57958'],
  ['#1a2e39', '#22605b', '#77ae7c'],
  ['#443125', '#886337', '#e6b655'],
  ['#512536', '#883239', '#ba9557'],
  ['#282935', '#3c536b', '#c3a477'],
  ['#352631', '#62433c', '#aa7245'],
  ['#492d3d', '#7d4653', '#e2b57a'],
  ['#1e3043', '#385464', '#739088'],
  ['#1e2132', '#334358', '#80a290'],
  ['#4c2933', '#a34a35', '#e9b865'],
  ['#122132', '#1f4e56', '#64a39c'],
  ['#171a2c', '#354358', '#af8245'],
  ['#221927', '#693044', '#b5854c'],
  ['#132032', '#1e304a', '#efb055'],
  ['#2d2730', '#50434a', '#bf975c'],
]
export const atlasMoves = [
  'walk',
  'run',
  'jump',
  'fall',
  'punch',
  'kick',
  'dive',
  'upper',
  'roots',
  'lash',
  'land',
  'duck',
  'guard',
  'catch',
  'sweep',
  'stagger',
]
const coats = new Set([1, 4, 5, 8, 10, 12, 13, 15, 16, 17, 18])
export function figure(
  c,
  id,
  state,
  t,
  phase = 0,
  q = {},
  item = '',
  mood = '',
) {
  const [shade, cloth, edge] = fabrics[id],
    uniform = id >= 15,
    hero = id === 0 || id === 14,
    heavy = id === 17
  const little = id === 0 || id === 4 || id === 8
  const sit = state === 'sit' || state === 'sleep',
    run = state === 'run',
    walk = state === 'walk'
  const moving = walk || run,
    wave = sin(phase),
    stride = moving ? wave : 0
  const low = ['duck', 'hide', 'crouch'].includes(state)
  const airborne = ['jump', 'takeoff', 'fall', 'dive', 'caught'].includes(state)
  const attacking = [
    'punch',
    'lash',
    'upper',
    'kick',
    'roots',
    'dive',
    'sweep',
  ].includes(state)
  const drive = attacking
    ? smooth((phase - 0.04) / 0.23) * (1 - smooth((phase - 0.42) / 0.53))
    : 0
  const wind = attacking ? sin(PI * unit(phase / 0.24)) : 0
  const kick = state === 'kick' || state === 'sweep',
    upper = state === 'upper',
    dive = state === 'dive'
  const recoil = state === 'stagger' ? 1 - smooth(phase) : 0
  const landing = state === 'land' ? 1 - smooth(phase) : 0
  const squat = sit
    ? 13
    : low
      ? 20
      : upper
        ? (1 - drive) * 15
        : landing
          ? landing * 13
          : moving
            ? 0
            : min(17, q.squat || 0)
  const breath = sin(t * 3.6 + id)
  const brace = [
    'guard',
    'aim',
    'sweep',
    'catch',
    'punch',
    'lash',
    'upper',
    'roots',
  ].includes(state)
  const hip =
    -29 +
    squat +
    (brace ? 2 : 0) -
    (run ? 4 * wave * wave : walk ? 2 * wave * wave : 0) +
    recoil * 7
  const lean = run
    ? 12
    : walk
      ? 3
      : kick
        ? -9 * drive
        : low
          ? 10
          : attacking
            ? 12 * drive - 5 * wind
            : airborne
              ? 6
              : recoil
                ? -10 * recoil
                : state === 'sleep'
                  ? 7
                  : (q.lean || 0) * 1.35
  const tx = lean + drive * 5 + (brace ? 3 : 0),
    ty =
      hip +
      Math.sqrt(max(0, 22 ** 2 - lean ** 2)) * -1 +
      breath * 0.8 +
      (state === 'sleep' ? 3 : 0)
  const bw = heavy ? 12 : [3, 7, 9].includes(id) ? 10 : little ? 8 : 10
  const skin = [5, 8, 13].includes(id) ? '#bd7854' : '#e6a572'
  function block(fill, x, y, w, h) {
    c.fillStyle = fill
    c.fillRect(round(x), round(y), w, h)
  }
  function poly(fill, ...pts) {
    c.beginPath()
    for (let i = 0; i < pts.length; i += 2)
      c.lineTo(round(pts[i]), round(pts[i + 1]))
    c.closePath()
    c.fillStyle = fill
    c.fill()
  }
  function line(color, width, a, b) {
    c.beginPath()
    c.moveTo(...a)
    c.lineTo(...b)
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
  function bone(a, b, width, col, light) {
    line(ink, width + 2, a, b)
    line(col, width, a, b)
    line(
      '#090d2159',
      width * 0.42,
      [a[0] - width * 0.24, a[1]],
      [b[0] - width * 0.24, b[1]],
    )
    line(
      light,
      1.5,
      [a[0] + width * 0.32, a[1] - 1],
      [b[0] + width * 0.32, b[1] - 1],
    )
  }
  c.lineCap = 'round'
  for (const side of [-1, 1]) {
    const front = side === 1,
      z = side * stride,
      swing = side * cos(phase)
    const up = max(0, swing)
    let fx = side * (brace ? 11 : 6),
      fy = -3
    if (moving) {
      fx = z * (run ? 19 : 12) - (run ? 8 : 2) * up
      fy +=
        -(run ? 19 : 7) * up ** 2 - (run ? max(0, Math.abs(z) - 0.74) * 26 : 0)
      if (q.vertical) {
        fx = side * 7 + z * 2
        fy = -4 + z * 4 - up * 9
      }
    } else if (sit) {
      fx = front ? 15 + (id % 5) : 6
      fy = -2 + sin(t * 2 + id) * (front ? 1 : 0)
    } else if (state === 'caught') {
      fx = front ? 7 : -8
      fy = front ? -1 : -13
    } else if (kick && front) {
      fx = 8 + drive * 34
      fy = -4 - drive * 28 - wind * 12
    } else if (airborne) {
      fx = front ? 14 : -17
      fy = front ? -18 : -9
      if (state === 'fall') {
        fx *= -1
        fy += 4
      }
    } else if (low || upper) {
      fx = front ? 10 : -15
    } else if (attacking) fx += side * drive * 7
    if (state === 'fallen') {
      fx = side * (4 + phase * 3)
      fy = front ? -1 : -5
    }
    if (state === 'jump' || state === 'takeoff' || state === 'fall') {
      const drift = state === 'fall' ? phase : 1 - phase
      fy -= min(1, drift) * 5
      fx += side * min(1, drift) * 5
    }
    const start = [side * 4, hip]
    const [knee, ankle] = bend(...start, fx - start[0], fy - hip, 15, 1)
    bone(
      start,
      knee,
      8,
      front ? '#353043' : '#1a1d2e',
      front ? '#62505a' : '#44333b',
    )
    bone(knee, ankle, 6, front ? '#462e30' : '#221c27', '#895543')
    line(
      front ? '#95613e' : '#553231',
      3,
      [knee[0] - 3, knee[1] + 2],
      [knee[0] + 3, knee[1] + 1],
    )
    const [x, y] = ankle
    poly(
      ink,
      x - 4,
      y - 4,
      x + 3,
      y - 3,
      x + 8,
      y + 1,
      x + 7,
      y + 3,
      x - 4,
      y + 3,
    )
    block(front ? '#a36a42' : '#593833', x, y, 6, 1)
  }
  function arm(side) {
    const near = side === 1,
      held = near && item
    const start = [tx - (attacking || state === 'catch' ? 3 : 7) * side, ty + 4]
    const s = -side * stride
    let dx = 5 + (q.reach || 0),
      dy = 19 - (q.raise || 0) * 1.4
    if (moving) {
      dx = s * (run ? 19 : 15) + 5
      dy = run ? 1 - s * 10 : 17 - s * 5
      if (q.vertical) {
        dx = -side * 5
        dy = 15 + s * 8
      }
    }
    if (state === 'guard' || state === 'aim' || attacking || low) {
      dx = near ? 12 : 18
      dy = near ? -1 : 2
    }
    if (sit) {
      dx = near ? 12 + (id % 5) : 19
      dy = near ? 13 : 15
      if (near && [2, 10].includes(id)) {
        dx = 8 + sin(t * 2)
        dy = -5 + sin(t) * 3
      }
      if (near && id === 1) {
        dx = 17
        dy = 3 + sin(t * 2)
      }
      if (near && id === 11) {
        dx = 10
        dy = 6
      }
    }
    if (airborne) {
      dx = side * 16
      dy = state === 'fall' ? -13 : 6
    }
    if (state === 'caught') {
      dx = side * 17
      dy = -15
    }
    if (held) {
      dx = 16
      dy = 10
    }
    if (state === 'talk') {
      dx = 12 + sin(t * 5) * 4
      dy = 6 + cos(t * 3) * 6
    }
    if (state === 'inspect') {
      dx = near ? 14 : 9
      dy = near ? 7 : 15
    }
    if (state === 'aim' || state === 'paper') {
      const aim = id === 16 && state === 'aim' ? smooth(phase) : 1
      dx = near ? 12 + 12 * aim : 18
      dy = state === 'paper' ? 6 : 13 - 12 * aim
      if (state === 'aim' && id !== 16) {
        const swing = smooth((phase - 0.68) * 4)
        dx = near ? -6 + 31 * swing : 11
        dy = near ? -20 + 24 * swing : 6
      }
    }
    if (state === 'catch') [dx, dy] = grip(phase)
    if (state === 'hurt' || state === 'stagger' || state === 'pain') {
      dx = near ? 7 : 10
      dy = 9
    }
    if (state === 'fallen') {
      dx = side * 4
      dy = near ? 21 : -15
    }
    if (state === 'surrender') {
      dx = 10
      dy = -18
    }
    if (attacking && near) {
      dx = 10 + drive * (upper ? 5 : kick ? -24 : 15) - wind * 6
      dy =
        (dive ? -17 : upper ? 15 : 0) +
        drive * (dive ? 35 : upper ? -35 : kick ? 9 : -2)
    }
    if (attacking && !near) dx = 17 - 10 * drive
    const [elbow, hand] = bend(...start, dx, dy, 12.5, -1)
    bone(
      start,
      elbow,
      heavy ? 10 : 7,
      near ? cloth : shade,
      near ? edge : cloth,
    )
    bone(elbow, hand, 6, near ? shade : ink, near ? edge : cloth)
    const [x, y] = hand
    const cuff = [x * 0.74 + elbow[0] * 0.26, y * 0.74 + elbow[1] * 0.26]
    line(near ? leather : shade, 7, elbow, cuff)
    line(near ? gold : cloth, 4, cuff, [cuff[0] + 0.4, cuff[1] - 1])
    poly(
      ink,
      x - 4,
      y - 1,
      x - 2,
      y - 4,
      x + 3,
      y - 3,
      x + 4,
      y + 1,
      x + 2,
      y + 4,
      x - 3,
      y + 3,
    )
    poly(
      uniform ? leather : skin,
      x - 3,
      y,
      x - 1,
      y - 3,
      x + 3,
      y - 2,
      x + 2,
      y + 2,
      x - 2,
      y + 2,
    )
    block(uniform ? gold : '#af6449', x - 2, y, 3, 1)
    block(rim, x, y - 2, 3, 1)
    if (!near) return
    if (state === 'paper' || item === 'letter') {
      block('#551e29', x - 1, y - 11, 14, 14)
      block('#f3dfb5', x, y - 10, 12, 11)
      block('#8c6344', x + 1, y - 8, 9, 1)
      block('#8c6344', x + 1, y - 6, 6, 1)
      block('#a13526', x + 7, y - 4, 4, 4)
    }
    if (item === 'jar') {
      block('#47767a', x - 2, y - 3, 7, 9)
      block('#c0f4d6', x - 1, y - 4, 3, 6)
      block(gold, x, y - 6, 4, 2)
    }
    if (item === 'bucket' || item === 'basket') {
      line(ink, 2, hand, [x - 8, y + 8])
      line(ink, 2, hand, [x + 8, y + 8])
      poly(leather, x - 10, y + 6, x + 11, y + 6, x + 8, y + 19, x - 8, y + 19)
      block(gold, x - 10, y + 7, 20, 2)
      block('#ba7742', x - 8, y + 15, 16, 2)
      if (item === 'basket')
        for (let i = 0; i < 3; i++) block('#da5c25', x - 6 + i * 5, y + 3, 4, 4)
    }
    if (item === 'hoe') {
      line('#965831', 3, [x - 8, y - 14], [x + 5, -3])
      block(ink, x + 4, -5, 10, 4)
    }
    if (
      id === 16 &&
      !['inspect', 'paper', 'idle', 'walk', 'fallen'].includes(state)
    ) {
      c.save()
      c.translate(x, y)
      if (state !== 'aim') c.rotate(1.12)
      block(ink, -3, -7, 21, 6)
      block('#9096a1', 0, -7, 18, 2)
      block(gold, -1, -5, 6, 2)
      block(leather, -3, -2, 5, 6)
      c.restore()
    }
    if (id === 15 && state !== 'fallen') {
      const a = state === 'aim' ? -1.3 + smooth(phase) * 2.95 : 0.24
      bone(hand, [x + 26 * sin(a), y - 26 * cos(a)], 4, '#2b1d28', '#bc8053')
    }
  }
  arm(-1)
  // The split coat trails the pelvis, with a separate leather cross-belt.
  const hem = hip + (coats.has(id) ? 13 : 5),
    tail = run ? 11 : walk ? 5 : 0
  poly(ink, tx - bw, ty, tx + bw, ty - 1, bw + 3, hem, -bw - 6 - tail, hem + 1)
  poly(
    shade,
    tx - bw + 1,
    ty,
    tx + bw - 1,
    ty,
    bw + 1,
    hem - 1,
    -bw - 4 - tail,
    hem - 1,
  )
  poly(cloth, tx - 4, ty, tx + bw - 1, ty + 1, bw + 1, hem - 2, -1, hem - 1)
  if (coats.has(id)) {
    const flap = sin(phase + t * 3) * 2
    poly(shade, -bw + 2, hip, -bw - 7 - tail, hem + flap, -4, hem - 2, 2, hip)
    poly('#0e142661', bw - 4, hip - 8, bw - 2, hem, 0, hem)
    line(edge, 1, [-bw - 4 - tail, hem - 2], [bw - 2, hem - 2])
  }
  // Lapel, folded undershirt, seam and the lamp-facing rim.
  poly(edge, tx + 1, ty, tx + bw, ty + 1, tx + bw - 3, ty + 10)
  poly(shade, tx + 2, ty + 2, tx + bw - 2, ty + 3, tx + 4, ty + 7)
  line('#ffc87991', 1, [tx + bw - 1, ty + 1], [bw, hip - 6])
  line('#16142668', 2, [tx + 2, ty + 9], [-2, hip - 4])
  if (id === 6 || id === 11) line('#a79a68', 2, [tx - 5, ty], [5, hip - 4])
  if (id === 10 || id === 2)
    poly('#804848', tx - 10, ty, tx + 6, ty - 2, tx + 8, ty + 4, tx + 3, ty + 9)
  if (!uniform && [1, 3, 6, 13].includes(id))
    poly('#b79169', tx - 2, ty + 8, tx + 6, ty + 6, bw, hem - 2, -4, hem - 1)
  line('#4c2b2a', 4, [tx - bw + 2, ty + 1], [6, hip - 3])
  line('#b8774a', 1, [tx - bw + 2, ty], [6, hip - 4])
  block(ink, -bw - 1, hip - 4, 2 * bw + 2, 5)
  block(leather, -bw - 1, hip - 3, 2 * bw + 2, 3)
  block(gold, 3, hip - 4, 4, 4)
  block('#784334', -bw - 3, hip - 4, 7, 8)
  block('#c48644', -bw - 2, hip - 3, 6, 2)
  if ([9, 11, 18].includes(id)) {
    block(ink, tx - 15, ty, 9, 19)
    block('#784634', tx - 14, ty + 1, 7, 15)
    block(gold, tx - 13, ty + 3, 6, 2)
  }
  if (uniform) {
    for (let i = 0; i < 3; i++) block(gold, tx + 5 - i, ty + 6 + i * 4, 2, 2)
    if (heavy) {
      poly(
        '#541f2a',
        tx - 7,
        ty - 4,
        tx - 11,
        ty + 3,
        -bw - 10 - tail,
        hem + 1,
        -4,
        hem - 5,
      )
      line(gold, 1, [tx - 11, ty + 3], [-bw - 10 - tail, hem])
      block('#e9af65', tx + 3, ty + 4, 4, 3)
    }
  }
  if (hero) {
    for (let i = 0; i < 26; i++) {
      let v = sin(t * 8 - i * 0.29) * i * 0.16
      let y = ty + i * (run ? -0.32 : walk ? 0.15 : 0.54) + v
      block('#7a1b31', tx - 6 - i, y, 2, 5)
      block('#da3631', tx - 6 - i, y, 2, 3)
      block('#ff8540', tx - 6 - i, y, 2, 1)
    }
  }
  c.save()
  c.translate(round(tx + (q.turn || 0)), round(ty + (q.head || 0)))
  c.rotate(
    state === 'sleep' || state === 'pain' ? 0.36 : run ? 0.13 : recoil * -0.3,
  )
  if (little) c.scale(1.12, 1.12)
  const hair = [2, 10].includes(id)
    ? '#9f9582'
    : id === 1
      ? '#682e26'
      : '#291c24'
  const shine = id === 0 ? '#b66132' : id === 14 ? '#874538' : '#85513a'
  poly(
    ink,
    -9,
    -12,
    -4,
    -17,
    6,
    -16,
    9,
    -12,
    9,
    -8,
    9,
    -6,
    8,
    -5,
    7,
    0,
    -4,
    0,
    -8,
    -4,
  )
  poly('#a4513c', -6, -12, 6, -13, 8, -7, 10, -6, 7, -5, 6, -1, -3, -1)
  poly(skin, 1, -12, 7, -12, 8, -7, 10, -6, 7, -5, 6, -2, 3, -3)
  poly(
    hair,
    -9,
    -2,
    -10,
    -12,
    -4,
    -18,
    4,
    -18,
    10,
    -12,
    5,
    -12,
    0,
    -6,
    -1,
    -10,
    -4,
    -3,
  )
  if (hero) {
    const v = sin(phase + t * 6) * 1.5
    poly(
      hair,
      -11,
      -1,
      -8,
      -7,
      -14,
      -5 + v,
      -9,
      -13,
      -15,
      -14 + v,
      -5,
      -17,
      -6,
      -21,
      2,
      -18,
      8,
      -21,
      6,
      -17,
      12,
      -13,
      9,
      -10,
      6,
      -12,
      3,
      -8,
      2,
      -12,
      -4,
      -6,
    )
    poly(shine, -11, -12, -4, -17, 6, -17, -1, -15, -5, -11, -5, -14)
    poly('#4e2e2a', -9, -8, -6, -12, -1, -13, -4, -10, -5, -5, -6, -9)
    line(shine, 1, [-11, -13 + v], [-6, -14])
    block('#e39a51', 4, -17, 4, 1)
    block('#d38751', -5, -17, 4, 1)
    block('#9d5738', 3, -13, 2, 1)
  } else if (uniform) {
    poly(ink, -8, -10, -13, -19, 7, -22, 11, -19, 8, -13, 15, -11, 14, -10)
    poly(cloth, -9, -16, -10, -19, 7, -21, 9, -18, 7, -15)
    block(gold, -8, -14, 16, 1)
    block(rim, 6, -18, 3, 4)
    if (heavy) {
      const wind = sin(phase + 3 * t) * 2
      poly('#9b2934', -7, -17, -16, -21, -20, -30 + wind, -10, -26)
      line('#f58551', 1, [-20, -30 + wind], [-11, -26])
      block('#d3a357', -8, -16, 8, 1)
    }
  } else if (id === 6 || id === 7) {
    poly(
      '#bd7935',
      -17,
      -12,
      -8,
      -16,
      -4,
      -22,
      5,
      -21,
      10,
      -15,
      16,
      -13,
      13,
      -11,
    )
    block('#ffe29c', -15, -13, 29, 2)
  } else if ([5, 11, 12].includes(id)) {
    poly(
      cloth,
      -13,
      3,
      -12,
      -11,
      -9,
      -18,
      3,
      -21,
      11,
      -12,
      4,
      -12,
      -2,
      -6,
      -3,
      2,
    )
    line(edge, 2, [-10, -16], [5, -19])
  } else if ([1, 4, 8, 10, 13].includes(id)) {
    poly(hair, -8, -15, -12, -11, -10, 4, -13, 11, -4, 5, -3, -9)
    block(shine, -9, -14, 5, 4)
    block(gold, -11, -3, 6, 2)
  }
  if ([2, 3, 7, 9, 17].includes(id))
    poly(hair, -3, -9, 2, -4, 8, -4, 5, 3, -2, 0)
  if (id === 2 || id === 10) {
    poly('#c3b296', -10, -11, -6, -17, 3, -17, 9, -13, 2, -13, -1, -8)
    block('#fff1bb', -3, -16, 6, 1)
  }
  if (id === 1 || id === 10) block(gold, -5, -4, 2, 3)
  if (id === 11) line(edge, 1, [-9, -8], [-6, -2])
  if (id === 9) {
    poly('#613b2d', -10, -13, -8, -18, 4, -19, 11, -13)
    line('#bd8152', 1, [-6, -18], [4, -18])
    block('#331d21', -9, -13, 21, 2)
  }
  if (id === 11) {
    poly('#274357', -11, -13, -8, -18, -3, -19, 0, -17, -6, -16)
    line('#75a9ae', 1, [-11, -10], [-11, -2])
  }
  if (id === 1 || id === 10) {
    poly(hair, -6, -8, -12, -10, -16, -6, -14, -1, -8, 1)
    block(id === 10 ? '#e0c098' : shine, -13, -8, 4, 2)
  }
  if (id === 6) {
    line('#774127', 2, [-8, -16], [6, -16])
    block('#ffe49f', -5, -20, 6, 1)
  }
  if (id === 3 || id === 2) {
    block('#fed989', 4, -10, 5, 1)
    block('#edb878', 4, -7, 4, 1)
  }
  block('#af6749', -3, -8, 3, 4)
  block(skin, -3, -8, 2, 3)
  if (id === 10 || id === 2) block('#994f3c', 4, -6, 2, 1)
  if (heavy) {
    block('#78412f', 2, -12, 2, 6)
    block('#d48851', 3, -8, 2, 2)
  }
  if (!uniform && id !== 11) block('#ffc88493', -5, -17, 4, 1)
  const shut =
    ['sleep', 'down', 'pain'].includes(state) ||
    ['cry', 'pain'].includes(mood) ||
    t % 3.8 < 0.095
  // The bridge sits off centre. Show the far eye and turn both shoulders into view.
  const soft = [1, 4, 8, 10, 13].includes(id)
  const beard = [2, 3, 7, 9, 17].includes(id)
  poly('#ad6049', -5, -10, 6, -13, 9, -10, 9, -5, 6, 0, 0, 0, -5, -4)
  poly(skin, -3, -10, 6, -12, 9, -9, 8, -4, 6, 0, 1, -1, -3, -5)
  poly('#ffcc8f', 5, -11, 8, -10, 9, -7, 7, -6, 5, -7)
  poly(hair, -7, -12, 0, -15, 6, -13, 2, -11, 0, -9, -1, -12, -5, -6)
  if (soft) {
    poly(hair, -9, -10, -5, -11, -4, -4, -6, 0, -7, 7, -11, 9, -9, 1)
    block('#ed9c77', 0, -5, 3, 2)
    block(gold, -5, -3, 2, 3)
  }
  if (beard) poly(hair, -4, -7, 0, -3, 4, -4, 8, -4, 7, 1, 4, 3, -2, 0)
  for (const [x, width] of [
    [-2, 4],
    [6, 3],
  ]) {
    block(hair, x, -10, width, 1)
    block(ink, x, -8, width, 1)
    if (!shut) {
      block('#fff1ce', x, -8, width, 2)
      block(ink, x + width - 2, -8, 2, 2)
    }
  }
  block('#b96948', 4, -6, 2, 1)
  block(
    soft ? '#ac5141' : beard ? '#d78356' : '#763f35',
    2,
    -3,
    4,
    state === 'talk' && sin(21 * t) > 0.1 ? 2 : 1,
  )
  if (mood === 'cry') block('#9ad2d2', 0, -6, 1, 4)
  if (q.rear) {
    poly(hair, -9, -12, 6, -16, 10, -11, 9, -4, 6, 1, -7, 0)
    poly(shine, -7, -12, 1, -15, 8, -12, 3, -13, -1, -10, 0, -13)
  }
  c.restore()
  if (hero) {
    poly(
      '#a11c2b',
      tx - 10,
      ty - 4,
      tx + 8,
      ty - 2,
      tx + 6,
      ty + 5,
      tx - 9,
      ty + 2,
    )
    block('#f85434', tx - 7, ty - 3, 14, 2)
  }
  arm(1)
  if (uniform) {
    poly(ink, tx - 12, ty + 6, tx - 9, ty - 2, tx + 1, ty, tx, ty + 6)
    line(edge, 2, [tx - 9, ty], [tx, ty + 1])
    for (let i = 0; i < (heavy ? 5 : 2); i++)
      block(heavy ? gold : cloth, tx - 10 + i * 2, ty + 2, 1, 4)
  }
}

// 32 different cels per cycle. The combat rows play once, gait rows loop.
export function cel(c, img, id, state, u) {
  const row = atlasMoves.indexOf(state)
  const frame = min(31, Math.floor(unit(u) * 32))
  c.drawImage(
    img.motion,
    frame * 112,
    (row + (id === 0 ? atlasMoves.length : 0)) * 96,
    112,
    96,
    -53,
    -88,
    112,
    96,
  )
}
