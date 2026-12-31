import { plate } from './iron.js'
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
  const breathe = sin(g.anim * 1.65 + g.post * 0.01)
  const tension =
    g.state === 'resist'
      ? 1
      : g.state === 'alarm'
        ? 0.8
        : g.state === 'alert'
          ? 0.55
          : 0
  g.press =
    (g.press || 0) + (tension - (g.press || 0)) * (1 - Math.exp(-dt * 3))
  const lunge = g.press
  const root = [
    -swing * 6 * sin(PI * f) + g.turn * (6 + 5 * lunge),
    -131 +
      (traveling ? bounce * 6 : 0) +
      3 * breathe +
      stomp * 5 +
      12 * lunge +
      3 * Math.abs(g.turn),
  ]
  g.hip = root
  const tilt =
    0.045 * breathe +
    g.turn * (0.145 + lunge * 0.16) -
    stomp * 0.1 +
    (traveling ? 0.056 * sin(PI * phase) : 0.025 * cos(g.anim))
  g.tilt = tilt
  g.chest = rotate(root, tilt, 0, -82)
  // The eyes lead the weighted pivot. Each angle has its own visor anchor.
  g.profile = g.turn * 0.72 + g.yaw * 0.28
  const yaw = Math.abs(g.profile),
    sign = Math.sign(g.profile)
  const threeQuarter = ease((yaw - 0.13) / 0.3),
    profile = ease((yaw - 0.57) / 0.29)
  g.views = [1 - threeQuarter, threeQuarter - profile, profile]
  g.neck = rotate(root, tilt, sign * (30 * threeQuarter + 19 * profile), -89)
  const lens = rotate(g.neck, tilt, 4 * g.yaw, 3 * lunge + 2 * breathe)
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
    const shoulder = rotate(
      g.chest,
      tilt,
      side * (51 - 35 * Math.abs(g.turn)),
      6 + side * 7 * g.turn,
    )
    const sweep = sin(PI * phase - 0.7) * side
    const pulling = g.state === 'resist' ? sin(g.anim * 4.2) : 0
    const a =
      side * (0.23 + 0.08 * sin(g.anim * 1.7 - 0.9) + 0.18 * lunge) -
      g.turn * 0.41 +
      (traveling ? 0.55 * sweep : sin(g.anim * 1.24 + side) * 0.15) +
      pulling * 0.26 +
      stomp * side * 0.49
    const elbow = rotate(shoulder, -a, 0, 55)
    const hand = rotate(
      elbow,
      -a +
        side * 0.34 -
        g.turn * (0.68 + lunge * 0.7) +
        0.16 * cos(g.anim + side),
      0,
      51,
    )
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
  return {
    ships,
    guards,
    march,
    crusher,
    ford,
    hunter: giant('quayWatch', 2145, 288),
  }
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
// A patrol pins a fleeing runner in its light, then commits to the step.
// Only the landing footprint registers a hit, never the light itself.
function hunt(w, g, dt) {
  if (w.cut) {
    g.hunt = null
    g.plant = null
    return
  }
  g.rest = Math.max(0, (g.rest || 0) - dt)
  if (!g.hunt && !g.rest) {
    const a = w.crowd.list.find(
      (a) =>
        a.active &&
        !a.struck &&
        !a.pinned &&
        a.type !== 8 &&
        a.type !== 4 &&
        a.y >= 274 &&
        Math.abs(a.x - g.x) < 65,
    )
    if (a) {
      a.pinned = true
      g.hunt = { a, age: 0, x: a.x, side: a.x < g.x ? -1 : 1 }
    }
  }
  const h = g.hunt
  if (!h) return
  const t = (h.age += dt)
  const step = ease((t - 0.18) / 0.6) * (1 - ease((t - 1.26) / 0.62))
  const lift =
    62 * ease((t - 0.12) / 0.56) * (1 - ease((t - 0.73) / 0.19)) +
    26 * Math.sin(Math.PI * ease((t - 1.26) / 0.62))
  g.plant = [-1, 1].map((side) => {
    const x = g.x + 25 * side
    return side === h.side ? [x + (h.x - x) * step, lift] : [x, 0]
  })
  if (t >= 0.92 && !h.hit) {
    h.hit = true
    w.strike(h.x, 288, 0.85)
    for (const a of w.crowd.list)
      if (a.active && Math.abs(a.x - h.x) < 20 && Math.abs(a.y - 288) < 15) {
        a.struck = true
        a.pinned = false
      }
  }
  if (t > 1.9) {
    h.a.pinned = false
    g.plant = null
    g.hunt = null
    g.rest = 5.4
  }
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
      follow(g, g.x + 158 + sin(a) * 58, dt)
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
  if (s === 9) {
    const g = w.fleet.hunter
    g.anim += dt
    hunt(w, g, dt)
    follow(g, g.hunt?.x ?? g.x + sin(w.time) * 190, dt)
    articulate(g, dt)
  }
  for (const g of guards) {
    if (s === 7) hunt(w, g, dt)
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
    const look = g.hunt && g.sensor.state === 'patrol' ? g.hunt.x : target
    if (s === 7 && !w.cut) g.sensor.target = look
    follow(g, look, dt)
    articulate(g, dt)
  }
  for (const g of march) {
    g.vx = 13 + (g.post % 7)
    g.x += g.vx * dt
    g.clock += dt
    g.anim += dt
    g.state = 'walk'
    g.high = g.x % 380 < 80
    follow(g, g.x + 182 + sin(g.clock * 0.74) * 84, dt)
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
  // Normalized armor cells. The top and bottom pins of each sleeve follow
  // its two rigid joints, with overlapping end caps covering the pivots.
  function armor(id, x, y, width, height) {
    c.drawImage(plate(id), x, y, width, height)
  }
  function segment(id, a, b, width) {
    c.save()
    c.translate(...a)
    c.rotate(atan2(a[0] - b[0], b[1] - a[1]))
    armor(id, -width / 2, -9, width, hypot(b[0] - a[0], b[1] - a[1]) + 18)
    c.restore()
  }
  function limb({ hip, knee, ankle, roll }, side) {
    segment(3, hip, knee, 79)
    segment(4, knee, ankle, 73)
    c.save()
    c.translate(...ankle)
    c.rotate(roll)
    c.scale(side, 1)
    armor(2, -16, -16, 63, 35)
    c.restore()
  }
  function arm(g, index) {
    const { shoulder, elbow, hand } = g.arms[index]
    segment(3, shoulder, elbow, 76)
    segment(5, elbow, hand, 83)
    c.save()
    c.translate(...hand)
    c.rotate(atan2(elbow[0] - hand[0], hand[1] - elbow[1]) * 0.6)
    armor(1, -25, -11, 50, 42)
    c.restore()
    c.save()
    c.translate(...shoulder)
    c.scale(index ? -1 : 1, 1)
    c.rotate((index ? -1 : 1) * g.tilt + 0.06 * sin(g.anim + index))
    armor(0, -36, -39, 68, 69)
    c.restore()
  }
  function heel(g, side = 1) {
    if (!g.hip) return
    c.save()
    c.translate(round(g.x), round(g.y))
    c.scale(g.scale, g.scale)
    limb(g.feet[side], side ? 1 : -1)
    c.restore()
  }
  function iron(g, beam = false, alarm = false) {
    if (!g.hip) return
    const dir = g.profile >= 0 ? 1 : -1,
      far = dir > 0 ? 1 : 0
    c.save()
    c.translate(round(g.x), round(g.y))
    c.scale(g.scale, g.scale)
    c.fillStyle = '#100d1e88'
    c.beginPath()
    c.ellipse(0, 0, 84, 8, 0, 0, 2 * PI)
    c.fill()
    for (const side of [-1, 1]) {
      const vent = rotate(g.hip, g.tilt, side * 24, -128)
      for (let i = 0; i < 5; i++) {
        const a = (g.anim * 0.52 + i * 0.2 + side * 0.11 + 1) % 1
        c.save()
        c.globalAlpha *= 0.26 * (1 - a)
        c.drawImage(
          images.cloud,
          vent[0] - a * 53 - 10,
          vent[1] - a * 67,
          14 + a * 91,
          12 + a * 40,
        )
        c.restore()
      }
    }
    limb(g.feet[far], dir)
    arm(g, far)
    limb(g.feet[1 - far], Math.abs(g.turn) > 0.38 ? dir : -dir)
    c.save()
    c.translate(...g.hip)
    c.rotate(g.tilt)
    c.scale(dir, 1)
    {
      const i = g.views.indexOf(Math.max(...g.views))
      c.drawImage(plate(6 + i), -75, -153, 150, 160)
    }
    c.restore()
    arm(g, 1 - far)
    c.restore()
    const [x, y] = g.lens
    glow(x, y, 18 * g.scale, alarm ? '#ff2816' : '#ff7e29ad')
    c.fillStyle = alarm ? '#ffebae' : '#ffae61'
    c.fillRect(round(x) - 2, round(y), 4, 2)
    if (beam) {
      const gradient = c.createLinearGradient(x, y, g.target, g.y)
      gradient.addColorStop(0, alarm ? '#ff412d9c' : '#fff4cb97')
      gradient.addColorStop(1, alarm ? '#fa282646' : '#efdc9717')
      c.fillStyle = gradient
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(g.target - 103, g.y)
      c.lineTo(g.target + 103, g.y)
      c.fill()
      glow(g.target, g.y, 55, alarm ? '#ee312677' : '#ffcf7c47')
    }
  }
  function ship(a) {
    c.save()
    c.translate(round(a.x), round(a.y))
    c.rotate(a.angle)
    c.scale(a.face * 0.82, 0.82)
    c.drawImage(images.vessels, 0, 0, 512, 170, -160, -56, 320, 112)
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
