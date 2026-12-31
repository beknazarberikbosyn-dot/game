import { actor, animate, drawActor } from './animation.js'
import { harbor } from './settlement.js'
import { ease } from './machines.js'
const { sin, cos, round, PI, floor } = Math
// Local x on the steamer, deck height above her keel line, pose.
const aboard = [
  ['weaver', 14, 0],
  ['child', 28, 0],
  ['farmer', 39, 0],
  ['mother', 54, 0],
  ['elder', 246, 0],
  ['merchant', 259, 0],
  ['child', 270, 0],
  ['traveller', 283, 0],
  ['smith', 72, 1],
  ['weaver', 90, 1],
  ['farmer', 134, 1],
  ['child', 146, 1],
  ['traveller', 176, 1],
  ['warden', 238, 1],
]
export function port() {
  const crew = [
    ['warden', harbor.gangway + 4, 0],
    ['smith', harbor.gangway + 17, 0],
    ['warden', 8, 1],
  ]
  return {
    x: harbor.ship,
    vx: 0,
    wheel: 0,
    drop: 0,
    people: aboard.map(([kind, x, deck], i) => ({
      ...actor('aboard' + i, kind, x, 0),
      deck,
      face: i % 3 ? -1 : 1,
    })),
    crew: crew.map(([kind, x, ship], i) => ({
      ...actor('crew' + i, kind, x, 0),
      ship,
      face: -1,
    })),
  }
}
export function portStep(w, dt) {
  if (w.stage !== 9) return
  const ship = w.port,
    u = w.cut === 'river' ? w.elapsed : 0
  const old = ship.x
  ship.x =
    harbor.ship + (u > 1.1 ? 26 * (u - 1.1) ** 2 * ease((9 - u) / 4 + 0.35) : 0)
  if (ship.x < old) ship.x = old + 46 * dt
  ship.vx = (ship.x - old) / dt
  ship.wheel += dt * (0.3 + ship.vx / 26)
  ship.drop = ease((u - 1.1) / 0.7)
  for (const [i, a] of ship.people.entries()) {
    const beat = floor(w.time * 0.4 + i * 0.37) % 4
    animate(
      a,
      u > 2.6
        ? i % 2
          ? 'fear'
          : 'point'
        : ['fear', 'look', 'wave', 'cry'][beat],
      i % 3 === 1 ? 'cry' : 'fear',
      dt,
    )
  }
  for (const [i, a] of ship.crew.entries()) {
    // The crew hold the crowd back, then jump aboard as she casts off.
    if (!a.ship && u > 0.7) {
      a.ship = 2
      a.from = a.x
    }
    const beat = floor(w.time * 0.8 + i * 1.3) % 3
    animate(a, ['point', 'wave', 'interact'][beat], 'angry', dt)
    a.speaking = w.speaker === 'sailor' && i === 0
  }
}
export function harborPainter(ctx, fx) {
  const { c, images, rect, path, glow } = ctx
  const { quay, shore } = harbor
  // The far reach of the river, between the opposite bank and the pier.
  function back(w) {
    const { cam, time: t } = w
    const x = Math.max(cam, quay + 6),
      right = Math.min(cam + 640, shore)
    if (right <= x) return
    const width = right - x
    for (const [y, h, color] of [
      [258, 6, '#8a4a4e'],
      [264, 9, '#5c3850'],
      [273, 13, '#3c2f4c'],
      [286, 16, '#2a2743'],
    ])
      rect(x, y, width, h, color)
    for (let i = 0; i < 76; i++) {
      const y = 259 + ((i * 17) % 40),
        near = (y - 254) / 40
      const px = quay + ((i * i * 53 + i * 211 + t * 9 * near) % (shore - quay))
      if (px > x - 24 && px < right)
        rect(
          px,
          y,
          6 + near * 20,
          1 + (near > 0.6),
          i % 3 ? '#c4675a88' : '#ffb06b99',
        )
    }
    bridge(2985, 262)
    // Two side jetties, their own boats and lamps.
    jetty(quay - 6, 2404, 271)
    jetty(2598, 2706, 268)
    boat(0, 2446, 274, t, 0.8)
    boat(1, 2650, 270, t + 2, 0.86)
    boat(1, 2830, 266, t + 1, 0.6)
    fx.play('blaze', 2839, 256, t, { scale: 0.7 })
    boat(2, 2560, 277, t + 4, 0.62)
    lamp(2300, 271, t)
    lamp(2380, 271, t + 1)
    lamp(2690, 268, t + 2)
  }
  function bridge(x, y) {
    for (let i = 0; i < 6; i++) {
      const px = x + i * 52
      if (i === 2) continue
      rect(px, y - 34, 52, 8, '#5d404c')
      rect(px, y - 36, 52, 2, '#a46a58')
      rect(px - 5, y - 30, 11, 34, '#4c3645')
      rect(px - 5, y - 30, 3, 34, '#7d5452')
      c.strokeStyle = '#4c3645'
      c.lineWidth = 7
      c.beginPath()
      c.arc(px + 26, y - 5, 22, PI, 2 * PI)
      c.stroke()
    }
    rect(x + 99, y - 34, 9, 21, '#4c3645')
  }
  function jetty(a, b, y) {
    rect(a, y, b - a, 5, '#4a2c31')
    rect(a, y, b - a, 2, '#a5674a')
    for (let x = a + 6; x < b; x += 18) {
      rect(x, y - 9, 3, 24, '#3a2230')
      rect(x, y - 10, 4, 2, '#b8744d')
      if (x + 18 < b)
        path(
          [
            [x + 1, y - 7],
            [x + 10, y - 4],
            [x + 19, y - 7],
          ],
          '#5b3a37',
          1,
        )
    }
  }
  function lamp(x, y, t) {
    rect(x, y - 38, 2, 39, '#251827')
    rect(x - 2, y - 44, 6, 8, '#251827')
    rect(x - 1, y - 43, 4, 6, '#ffd680')
    glow(x + 1, y - 40, 21 + sin(t * 9), '#ffbb5a77')
  }
  function boat(kind, x, y, t, scale) {
    c.save()
    c.translate(round(x), round(y + sin(t * 1.6) * 1.5))
    c.rotate(sin(t * 1.1) * 0.018)
    c.scale(scale, scale)
    if (kind === 2)
      c.drawImage(images.craft, 320, 0, 160, 112, -80, -108, 160, 112)
    else c.drawImage(images.vessels, 49, 330, 414, 173, -80, -76, 160, 80)
    c.restore()
  }
  // Height of the gangway under a sailor.
  const plank = (x) => 288 - (x - harbor.gangway) * 0.63
  // Steamer, her passengers and the gangway. Row 0 is behind people, row 1 before.
  function steamer(w) {
    const ship = w.port,
      t = w.time
    const x = round(ship.x),
      y = 116 + round(sin(t * 1.3) * 1.5)
    if (x > w.cam + 660) return
    for (let i = 0; i < 9; i++) {
      const age = (t * 0.55 + i / 9) % 1
      for (const px of [122, 160])
        glow(
          x + px - age * (24 + ship.vx * 1.4),
          y + 18 - age * 74,
          9 + age * 24,
          '#2b2030a0',
        )
    }
    c.drawImage(images.vessels, 0, 198, 512, 120, x, y + 10, 304, 178)
    const stand = (a, px, py) => {
      c.save()
      c.translate(px, py)
      drawActor(c, images, { ...a, x: 0, y: 0 }, a.item)
      c.restore()
    }
    for (const a of ship.people) if (a.deck) stand(a, x + a.x, y + 97)
    c.fillStyle = '#c0804a'
    for (let i = 56; i < 248; i += 9) c.fillRect(x + i, y + 87, 2, 9)
    c.fillRect(x + 54, y + 85, 194, 2)
    for (const a of ship.people) if (!a.deck) stand(a, x + a.x, y + 137)
    for (const a of ship.crew) if (a.ship === 1) stand(a, x + a.x, y + 137)
    c.drawImage(images.vessels, 0, 287, 512, 31, x, y + 142, 304, 46)
    // Paddle wheel behind its arch.
    c.save()
    c.beginPath()
    c.rect(x + 104, y + 138, 97, 56)
    c.clip()
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4 + ship.wheel
      const dx = cos(a),
        dy = sin(a)
      path(
        [
          [x + 152, y + 172],
          [x + 152 + dx * 29, y + 172 + dy * 29],
        ],
        '#8d5a41',
        2,
      )
      path(
        [
          [x + 152 + dx * 30 - dy * 7, y + 172 + dy * 30 + dx * 7],
          [x + 152 + dx * 30 + dy * 7, y + 172 + dy * 30 - dx * 7],
        ],
        '#d08a55',
        4,
      )
    }
    c.restore()
    if (ship.vx > 4)
      for (let i = 0; i < 16; i++) {
        const age = (t * 1.6 + i / 16) % 1
        rect(
          x + 120 - age * 88,
          y + 184 - sin(age * PI) * (6 + (i % 5) * 3),
          4,
          2,
          i % 2 ? '#e7c9b8' : '#a68b95',
        )
      }
    const g = harbor.gangway + 6
    const reach = [x + 12, y + 137]
    if (ship.drop < 1)
      path(
        [
          [g - 6, 288 + ship.drop * 30],
          [reach[0] + ship.drop * 4, reach[1] + ship.drop * 52],
        ],
        '#3f2430',
        7,
      )
    if (!ship.drop) {
      path([[g - 6, 286], reach], '#c98652', 2)
      path(
        [
          [g - 6, 268],
          [reach[0], reach[1] - 17],
        ],
        '#8d5a41',
        2,
      )
    }
    for (const a of ship.crew) {
      if (a.ship === 1) continue
      const hop = a.ship === 2 ? ease((w.elapsed - 0.7) / 0.6) : 0
      stand(
        a,
        round(a.x + (x + 20 + a.x - harbor.gangway - a.x) * hop),
        round(plank(a.x) + (y + 137 - plank(a.x)) * hop - sin(hop * PI) * 16),
      )
    }
  }
  // A bow wave from the wading giant sweeps the pier.
  function surge(w) {
    const u = w.elapsed
    if (w.cut !== 'river' || u < 4.3 || u > 7.2) return
    const k = (u - 4.3) / 1.7,
      x = 2730 - 340 * k,
      h = 52 * ease(k * 1.4) * (1 - ease((u - 6.1) / 1))
    for (const [lift, color] of [
      [1, '#241f3d'],
      [0.8, '#3b3358'],
      [0.52, '#5b4467'],
    ])
      path(
        [
          [x - 62, 306],
          [x - 34, 304 - h * 0.45 * lift],
          [x - 22, 301 - h * lift],
          [x + 4, 303 - h * 0.86 * lift],
          [x + 56, 304 - h * 0.3 * lift],
          [x + 124, 306],
        ],
        color,
      )
    for (let i = 0; i < 26; i++) {
      const a = (u * 1.9 + i * 0.13) % 1
      rect(
        x - 30 + sin(i * 9) * 16 - a * 20,
        299 - h * (0.75 + 0.45 * sin(i * 5)) - a * 9,
        4 + (i % 4),
        2,
        i % 3 ? '#f0d3c0' : '#c79f9f',
      )
    }
  }
  // Mooring gear on the quay and the lonely far bank.
  function props(w) {
    if (w.cam < quay + 20 && w.cam + 640 > quay - 260) {
      for (const [x, kind] of [
        [2044, 0],
        [2064, 0],
        [2053, 1],
        [2236, 2],
        [2256, 2],
      ]) {
        if (kind === 2) {
          rect(x, 277, 9, 11, '#241a29')
          rect(x - 2, 275, 13, 4, '#6b5560')
          continue
        }
        const y = kind ? 252 : 270
        rect(x, y, 19, 18, '#2c1b26')
        rect(x + 1, y + 1, 17, 16, '#94603a')
        path(
          [
            [x + 2, y + 2],
            [x + 17, y + 16],
          ],
          '#5b3627',
          2,
        )
        rect(x + 1, y + 1, 17, 2, '#c98a50')
      }
      crane(2246)
    }
    if (w.cam + 640 > shore) {
      c.save()
      c.translate(3476, 290)
      c.rotate(0.14)
      c.drawImage(images.craft, 320, 84, 160, 36, -80, -34, 160, 36)
      c.restore()
      for (let i = 0; i < 26; i++) {
        const x = shore + 4 + i * 5 + (i % 3) * 2,
          h = 13 + ((i * 7) % 15)
        path(
          [
            [x, 292],
            [x + sin(w.time * 1.4 + i) * 3, 290 - h],
          ],
          i % 3 ? '#4a3440' : '#6d4a48',
          2,
        )
      }
    }
  }
  function crane(x) {
    rect(x, 186, 7, 102, '#2c1b26')
    rect(x + 1, 186, 3, 102, '#87513a')
    path(
      [
        [x + 3, 230],
        [x + 62, 176],
      ],
      '#2c1b26',
      8,
    )
    path(
      [
        [x + 3, 229],
        [x + 62, 175],
      ],
      '#9d6343',
      3,
    )
    path(
      [
        [x + 3, 188],
        [x + 61, 176],
      ],
      '#4a323b',
      2,
    )
    rect(x + 59, 177, 1, 44, '#4a323b')
    rect(x + 50, 221, 19, 15, '#2c1b26')
    rect(x + 51, 222, 17, 12, '#94603a')
  }
  return { back, steamer, surge, props }
}
