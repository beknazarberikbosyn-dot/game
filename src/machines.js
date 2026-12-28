import { entity } from './animation.js'
const { sin, cos, atan2, PI, floor, round, hypot } = Math
const unit = (t) => Math.min(1, Math.max(0, t))
export function ease(t) {
  t = unit(t)
  return t * t * (3 - 2 * t)
}
export const posts = [410, 1010, 1410]
export function giant(id, x, y, scale = 1) {
  return {
    ...entity(id, x, y, 168 * scale, 256 * scale, 'foot', 'observe'),
    scale,
    post: x,
    clock: 0,
    yaw: 0,
    turn: 0,
    feet: [],
    lens: [x, y - 235],
    target: x,
    steps: 0,
  }
}
// Two equal rigid segments of length 64. The normal sets the bend direction.
function leg(hip, ankle, side) {
  const [x, y] = hip,
    dx = ankle[0] - x,
    dy = ankle[1] - y
  const reach = hypot(dx, dy)
  const k = Math.sqrt(Math.max(0, 64 ** 2 - reach ** 2 / 4)) / reach
  return [x + dx / 2 + side * dy * k, y + dy / 2 - side * dx * k]
}
const rotate = ([x, y], a, dx, dy) => [
  x + dx * cos(a) - dy * sin(a),
  y + dx * sin(a) + dy * cos(a),
]
export function articulate(g, dt, impact) {
  // A foot stays at its last landing until it is that foot's turn to move.
  const phase = g.clock / 1.8,
    n = floor(phase),
    f = phase - n,
    swing = n % 2 ? 1 : -1
  const traveling = g.vx !== 0,
    stomp = g.stomp ?? 0
  const bounce = sin(PI * unit((f - 0.8) * 5))
  const root = [
    -swing * 4 * sin(PI * f) + g.turn * 4,
    -131 + (traveling ? bounce * 6 : 0) + 2 * sin(g.anim * 2) + stomp * 5,
  ]
  g.hip = root
  const tilt = 0.026 * sin(g.anim * 2) + g.turn * 0.075 - stomp * 0.1
  g.tilt = tilt
  g.chest = rotate(root, tilt, 0, -82)
  g.neck = rotate(g.chest, tilt, 0, -6)
  g.head = tilt + g.yaw * 0.26
  const lens = rotate(g.neck, g.head, g.yaw * 13, -30)
  g.lens = [g.x + lens[0] * g.scale, g.y + lens[1] * g.scale]
  g.arms = []
  for (const side of [-1, 1]) {
    const hip = rotate(root, tilt, 25 * side, 0)
    const footPhase = side === swing ? ease((f - 0.13) / 0.67) : 0
    if (n !== g.stepIndex) {
      g.highStep = g.high
      g.stepIndex = n
    }
    const height =
      side === swing ? sin(PI * footPhase) * (g.highStep ? 45 : 23) : 0
    const stride = (g.vx * 1.8) / g.scale
    // On a straight walk hip travels one stride and swing foot travels two.
    const offset =
      side === swing
        ? stride * ((n === 0 ? footPhase : 2 * footPhase - 1) - f)
        : stride * -f
    // A scripted step gives every foot a place in the world and a height.
    const plant = g.plant?.[side === 1 ? 1 : 0]
    const ankle = plant
      ? [(plant[0] - g.x) / g.scale, -19 - plant[1]]
      : [25 * side + offset, -19 - height - (side === 1 ? stomp * 69 : 0)]
    const knee = leg(hip, ankle, side)
    const roll = height > 0.01 ? sin(PI * 2 * footPhase) * 0.19 : 0
    g.feet[side === 1 ? 1 : 0] = { hip, knee, ankle, roll }
    const shoulder = rotate(g.chest, tilt, side * 49, 13)
    const a =
      side * (0.28 + 0.08 * sin(g.anim * 2 - 0.9)) +
      0.25 * sin(PI * phase - 0.56) +
      stomp * side * 0.49
    const elbow = rotate(shoulder, -a, 0, 55)
    const hand = rotate(elbow, -a + side * 0.15, 0, 51)
    g.arms.push({ shoulder, elbow, hand })
    if (side === swing && g.steps < floor(phase + 0.2)) {
      g.steps = floor(phase + 0.2)
      impact?.(g.x + ankle[0] * g.scale, g.y, g.scale)
    }
  }
}
export function follow(g, target, dt) {
  g.target = target
  const aim = Math.max(-1, Math.min(1, (target - g.x) / 136))
  g.yaw += (aim - g.yaw) * (1 - Math.exp(-5 * dt))
  g.turn += (g.yaw - g.turn) * (1 - Math.exp(-1.4 * dt))
}
export function fleet() {
  const ships = [1195, 1485, 1775].map((x, i) => ({
    ...entity('ship' + i, x - 430, 48, 260, 92, 'none', 'deploy'),
    port: x,
    face: 1,
    angle: 0,
    delay: i * 0.5,
    drop: 0,
    open: 0,
    cargo: giant('cargo' + i, x, 259, 0.64),
  }))
  const guards = posts.map((x, i) => giant('watch' + i, x, 288))
  const march = [0, 1, 2, 3].map((i) => ({
    ...giant('march' + i, 150 + i * 760, 258, 0.55),
    clock: i * 0.41,
    anim: i * 0.41,
  }))
  const crusher = giant('crusher', 1180, 288, 4)
  // Waist-deep behind the steamer, wading towards the pier.
  const ford = giant('ford', 2752, 334, 0.91)
  return { ships, guards, march, crusher, ford }
}
// The bound giant tears loose, steps over the roots and brings its foot down.
export const treadmark = 1608
export function trample(w, g) {
  const u = w.elapsed,
    end = w.breakTime
  const near = ease((u - end + 2.6) / 0.95),
    swing = ease((u - end + 1.65) / 1.1),
    fall = Math.min(1, Math.max(0, (u - end + 0.5) / 0.5)) ** 2
  g.x = 1410 + 50 * near + 66 * swing
  g.plant = [
    [1385 + 93 * near, 24 * sin(PI * near)],
    [
      1435 + (treadmark - 1435) * swing,
      w.struggle * 30 + 76 * ease((u - end + 1.65) / 0.6) * (1 - fall),
    ],
  ]
}
export function machines(w, dt) {
  const { ships, guards, march, crusher, ford } = w.fleet
  const impact = (x, y, k) => w.strike(x, y, k)
  const s = w.stage,
    u = w.elapsed
  if (s === 6 || w.cut === 'arrival') {
    const t = (w.invasion += dt)
    for (const ship of ships) {
      const a = Math.max(0, t - ship.delay)
      const old = ship.x
      ship.x = ship.port - 430 * (1 - ease(a / 5)) + Math.max(0, a - 8) * 10
      ship.vx = (ship.x - old) / dt
      ship.anim = a * 11
      ship.y = 46 + sin(a * 1.7) * 2 + ship.delay * 13
      ship.angle = sin(a * 1.3) * 0.024
      if (a >= 3.6 && a - dt < 3.6) w.emit('hatch', { x: ship.x })
      ship.open = ease((a - 3.6) / 0.8) * (1 - ease((a - 6.8) / 0.9))
      const prev = ship.drop
      ship.drop = ease((a - 4.3) / 2.4)
      ship.state =
        ship.drop === 1 ? 'released' : ship.open ? 'deploy' : 'cruise'
      const g = ship.cargo
      if (prev < 1) {
        g.x = ship.x + sin(a * 2) * 4
        g.y = ship.y + 29 + ship.drop * (259 - ship.y - 29)
        if (ship.drop === 1) impact(g.x, g.y, 0.64)
      } else {
        g.vx = 7
        g.x += dt * g.vx
        g.clock += dt
      }
      g.anim += dt
      follow(g, g.x + sin(a) * 70, dt)
      articulate(g, dt, impact)
    }
  }
  if (w.cut === 'crush') {
    // Room coordinates: the sole comes down on the bed through the roof.
    crusher.x = 340
    crusher.stomp = 1.45 * (1 - ease((u - w.impactTime + 0.5) / 0.5))
    crusher.state = 'crush'
    crusher.anim += dt
    articulate(crusher, dt)
  }
  if (s < 7) return
  for (const g of guards) {
    const engaged = s === 7 && !w.cut && g.sensor.state !== 'patrol'
    const trapped = w.cut === 'mages' && g.post === 1410
    g.anim += dt
    if (trapped) trample(w, g)
    g.state = trapped
      ? u < w.breakTime
        ? 'resist'
        : 'recover'
      : engaged
        ? g.sensor.state
        : 'scan'
    const target = trapped
      ? treadmark
      : engaged
        ? g.sensor.target
        : g.x + sin(w.time * 1.25 + g.post) * 230
    follow(g, target, dt)
    articulate(g, dt)
  }
  for (const g of march) {
    g.vx = 8
    g.x += g.vx * dt
    g.clock += dt
    g.anim += dt
    g.state = 'walk'
    g.high = g.x % 380 < 80
    follow(g, g.x + sin(g.clock) * 140, dt)
    articulate(g, dt, impact)
  }
  if (s === 9 && !w.cut) {
    ford.anim += dt
    follow(ford, ford.x + sin(ford.anim) * 130, dt)
    articulate(ford, dt)
  }
  if (w.cut === 'river') {
    ford.vx = -26
    ford.x += dt * ford.vx
    ford.anim += dt
    ford.clock += dt
    follow(ford, u < 6 ? w.p.x : ford.x + sin(ford.anim * 0.74) * 140, dt)
    articulate(ford, dt, impact)
  }
}

export function machinePainter(c, images, glow) {
  // Source regions within the 128 px cells. Avoid rotating transparent margins.
  const bounds = [
    [20, 4, 88, 114],
    [31, 4, 67, 62],
    [27, 4, 75, 64],
    [47, 9, 36, 55],
    [44, 9, 42, 51],
    [44, 10, 43, 35],
    [42, 9, 46, 64],
    [45, 9, 40, 64],
    [30, 0, 80, 31],
    [42, 4, 45, 45],
    [21, 9, 87, 39],
    [39, 5, 50, 20],
  ]
  function part(id, joint, pivot, angle = 0, scale = 1) {
    c.save()
    c.translate(...joint)
    c.rotate(angle)
    c.scale(scale, scale)
    const [x, y, w, h] = bounds[id]
    c.drawImage(
      images.engine,
      (id % 4) * 128 + x,
      floor(id / 4) * 128 + y,
      w,
      h,
      x - 64,
      y - pivot,
      w,
      h,
    )
    c.restore()
  }
  function segment(id, a, b) {
    part(id, a, 9, atan2(a[0] - b[0], b[1] - a[1]))
  }
  // The lower rod disappears inside the cylinder as the knee bends.
  function piston([x, y], [bx, by], side) {
    const length = hypot(bx - x, by - y)
    c.save()
    c.translate(x, y)
    c.rotate(atan2(x - bx, by - y))
    c.translate(17 * side, 0)
    for (const [width, h, color] of [
      [8, length, '#231922'],
      [4, length, '#edbb7a'],
      [10, 33, '#281d27'],
      [6, 31, '#a96037'],
      [2, 31, '#ecc273'],
    ]) {
      c.fillStyle = color
      c.fillRect(-width / 2, 0, width, h)
    }
    c.restore()
  }
  function limb({ hip, knee, ankle, roll }) {
    segment(6, hip, knee)
    segment(7, knee, ankle)
    const side = Math.sign(hip[0])
    piston(rotate(hip, 0, 0, 30), rotate(knee, 0, 0, 16), side)
    part(8, ankle, 11, roll)
    part(9, knee, 26, 0, 0.84)
  }
  // The near leg alone, for people and rooms that end up beneath it.
  function heel(g) {
    if (!g.hip) return
    c.save()
    c.translate(round(g.x), round(g.y))
    c.scale(g.scale, g.scale)
    limb(g.feet[1])
    c.restore()
  }
  function iron(g, beam = false, alarm = false) {
    if (!g.hip) return
    c.save()
    c.translate(round(g.x), round(g.y))
    c.scale(g.scale, g.scale)
    if (g.scale <= 1) {
      c.fillStyle = '#170e2280'
      c.beginPath()
      c.ellipse(0, 0, 92, 8, 0, 0, 2 * PI)
      c.fill()
      for (const sign of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const t = (g.anim * 0.65 + i * 0.22 + sign * 0.13 + 1) % 1
          glow(
            g.chest[0] + sign * (36 + t * 32),
            g.chest[1] - 23 - t * 49,
            8 + 15 * t,
            '#cab59d33',
          )
        }
      }
    }
    for (const foot of g.feet) limb(foot)
    part(10, g.hip, 31, g.tilt)
    for (const { shoulder, elbow, hand } of g.arms) {
      segment(3, shoulder, elbow)
      segment(4, elbow, hand)
      part(9, elbow, 26, 0, 0.77)
      part(5, hand, 10)
    }
    part(0, g.chest, 27, g.tilt)
    for (const { shoulder } of g.arms) part(2, shoulder, 34, g.tilt, 0.87)
    part(1, g.neck, 59, g.head)
    c.translate(...g.neck)
    c.rotate(g.head)
    c.fillStyle = alarm ? '#fff8bd' : '#ff973c'
    c.fillRect(g.yaw * 13 - 4, -32, 8, 4)
    c.restore()
    const [x, y] = g.lens
    glow(x, y, 18 * g.scale, alarm ? '#ff2816' : '#ff7e2955')
    if (beam) {
      c.fillStyle = alarm ? '#ff3b2a70' : '#ffc06147'
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(g.target - 103, g.y)
      c.lineTo(g.target + 103, g.y)
      c.fill()
    }
  }
  function ship(a) {
    c.save()
    c.translate(round(a.x), round(a.y))
    c.rotate(a.angle)
    c.scale(a.face * 0.82, 0.82)
    c.drawImage(images.freighter, -160, -48)
    c.fillStyle = '#291c24'
    c.fillRect(-140, 12 + round(-31 * cos(a.anim)), 4, round(62 * cos(a.anim)))
    c.fillRect(-45, 43, 90, 9)
    for (const k of [-1, 1]) {
      c.save()
      c.translate(k * 45, 49)
      c.rotate(-k * a.open * 1.42)
      c.fillStyle = '#734632'
      c.fillRect(k < 0 ? 0 : -44, 0, 44, 5)
      c.restore()
    }
    c.restore()
    if (!a.drop) return
    const g = a.cargo
    c.save()
    if (a.drop < 1) {
      c.beginPath()
      c.rect(a.x - 220, a.y + 37, 440, 300)
      c.clip()
    }
    if (a.drop < 1) {
      c.strokeStyle = '#302532'
      c.lineWidth = 2
      for (const k of [-1, 1]) {
        c.beginPath()
        c.moveTo(a.x + 40 * k, a.y + 34)
        c.lineTo(g.x + 32 * k, g.y - 112)
        c.stroke()
      }
    }
    iron(g)
    c.restore()
  }
  return { iron, ship, heel }
}
