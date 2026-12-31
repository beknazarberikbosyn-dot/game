import { entity } from './animation.js'
import { ease } from './machines.js'
import { street, harbor } from './settlement.js'
const { sin, cos, abs, floor, round } = Math
const group = (n, init) => Array.from({ length: n }, (_, i) => init(i))
export function weather() {
  return {
    birds: group(13, (i) => ({
      ...entity('bird' + i, 0, 0, 20, 15),
      nest: [22, 193, 433, 738, 917, 1112, 1170, 1435][i % 8],
      offset: i * 3.7,
    })),
    clouds: group(10, (i) => ({
      ...entity(
        'cloud' + i,
        i * 197 - 70,
        34 + ((i * 57) % 102),
        90 + ((i * 51) % 153),
        36 + (i % 4) * 7,
      ),
      vx: 2 + (i % 5),
    })),
    particles: group(200, (i) => ({
      ...entity('mote' + i, 0, 0, 1, 1),
      active: false,
    })),
    next: 0,
    shock: 0,
    splashes: [],
    wind: 1,
  }
}
export function burst(w, x, y, type, count, k = 1) {
  const fx = w.fx
  for (let i = 0; i < count; i++) {
    const j = fx.next++ % fx.particles.length,
      a = fx.particles[j]
    const mass = 1 + (j % 5) * 0.4,
      solid = type === 'beam',
      spray = type === 'spray'
    Object.assign(a, {
      x,
      y,
      state: type,
      active: true,
      anim: 0,
      mass,
      width: solid ? round(12 * mass) : spray ? 2 : 4,
      height: solid ? 6 : 3,
      collision: solid ? 'ground' : 'none',
      life: solid ? 3.3 : spray ? 0.75 : 1.65,
      vx: sin(j * 174) * k * (solid ? 230 / mass : 62),
      vy:
        -(0.52 + 0.48 * abs(cos(j * 11))) *
        k *
        (solid ? 185 : spray ? 122 : 41),
      ay: solid ? 420 : spray ? 330 : -16,
    })
  }
}
export function damage(w, x, amount) {
  const b = w.town.buildings.find((a) => abs(a.x - x) < 88)
  if (!b || b.damage >= amount) return
  b.damage = amount
  b.state = amount === 1 ? 'cracked' : 'ruin'
  burst(w, b.x, b.y - 96, 'beam', 12)
  burst(w, b.x, b.y - 43, 'dust', 22, 1.5)
  w.emit('break', { x })
}
export function shock(w, x, y, k) {
  const distance = Math.abs(w.p.x - x)
  w.fx.shock = Math.max(w.fx.shock, k / (1 + (distance / 210) ** 2))
  burst(w, x, y, 'dust', k < 0.7 ? 5 : 12, k)
  if ((w.cut === 'arrival' || w.stage === 6) && abs(x - 1280) >= 88)
    damage(w, x, 1)
  if (w.stage === 7 && !w.cut && k > 0.5 && y < 260) damage(w, x, 2)
  if (w.cut === 'river' && x >= harbor.quay && x <= harbor.shore) splash(w, x)
}
export function splash(w, x) {
  burst(w, x, 300, 'spray', 18)
  w.fx.splashes.push({ x, time: w.time })
  w.emit('water', { x })
}
export function weatherStep(w, dt) {
  const fx = w.fx,
    t = w.time
  fx.shock = Math.max(0, fx.shock - dt * 2)
  w.wind = 1 + 0.6 * sin(t * 1.7) + ease(w.invasion / 3) * 1.4 + fx.shock * 3
  for (const a of fx.clouds) {
    a.x += a.vx * dt * w.wind
    if (a.x > 1840) a.x -= 1980
  }
  for (const bird of fx.birds) {
    const beat = (t + bird.offset) % 15
    if (!w.invasion) {
      const fly = Math.max(0, beat - 4) / 11
      bird.x = bird.nest + sin(fly * 6.28) * 180
      const perch = street(bird.nest) - (142 + (bird.nest % 71)) * 0.96
      bird.y = perch - 55 * sin(fly * Math.PI) + sin(fly * 6 * Math.PI) * 12
      bird.vx = fly ? cos(fly * 6.28) * 102 : 0
      bird.state = fly ? 'fly' : 'perch'
    } else {
      bird.vx = -105 + bird.offset
      bird.vy = -29 - bird.offset
      bird.x += bird.vx * dt
      bird.y += bird.vy * dt
      bird.state = 'flee'
    }
    bird.anim += dt * (bird.state === 'flee' ? 17 : 9)
  }
  for (const a of fx.particles) {
    if (!a.active) continue
    a.anim += dt
    a.vy += a.ay * dt
    a.y += a.vy * dt
    a.x += a.vx * dt
    if (a.state === 'beam') {
      const base = w.stage >= 7 ? 288 : street(a.x)
      if (a.y >= base) {
        if (a.vy > 160) {
          burst(w, a.x, base, 'dust', 3, 0.6)
          w.emit('chip', { x: a.x })
        }
        a.y = base
        a.vy = a.vy > 15 ? -a.vy * 0.23 : 0
        a.vx *= 0.64
      }
    }
    if (a.anim >= a.life) a.active = false
  }
  while (fx.splashes.length && t - fx.splashes[0].time > 1.7)
    fx.splashes.shift()
}
export function atmosphere({ c, images, rect, path, sprite, glow }) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  function ramp(y, height, stops) {
    const g = c.createLinearGradient(0, y, 0, y + height)
    for (const [stop, col] of stops) g.addColorStop(stop, col)
    return g
  }
  const skies = [
    ramp(0, 315, [
      [0, '#292638'],
      [1, '#8d6870'],
    ]),
    ramp(0, 315, [
      [0, '#2a2037'],
      [0.6, '#903736'],
      [1, '#f08541'],
    ]),
  ]
  const haze = ['#292538', '#373457'].map((col) =>
    ramp(62, 138, [
      [0, col + '00'],
      [1, col + '92'],
    ]),
  )
  function air(w, ash, gloom) {
    const { time: t, cam, fx } = w
    c.save()
    if (gloom < 1)
      for (const a of fx.clouds) {
        c.globalAlpha = 0.11
        sprite('cloud', a.x - cam * 0.22, a.y - 32, a.width, a.height)
      }
    if (!gloom) glow(465, 79, 103, '#fff8b874')
    else {
      c.globalAlpha = gloom * 0.16
      c.fillStyle = skies[+ash]
      c.fillRect(0, 0, 640, 360)
      glow(464, 112, 112, '#ff702f88')
      for (const a of fx.clouds) {
        c.globalAlpha = 0.07
        sprite('cloud', a.x - cam * 0.22, a.y - 50, a.width * 1.6, a.height * 2)
      }
    }
    c.restore()
  }
  function birds(w) {
    c.save()
    for (const a of w.fx.birds) {
      if (abs(a.x - w.cam - 320) > 343) continue
      c.save()
      c.translate(round(a.x), round(a.y))
      c.scale(Math.sign(a.vx) || 1, 1)
      c.drawImage(
        images.bird,
        32 * (a.state === 'perch' ? 1 : floor(a.anim) % 4),
        0,
        32,
        24,
        -9,
        -10,
        18,
        14,
      )
      c.restore()
    }
    c.restore()
  }
  function shadows(w) {
    c.save()
    c.fillStyle = '#130e283f'
    const people = w.stage < 7 ? w.people.villagers : w.people.city
    for (const a of [...people, ...w.crowd.list, w.p]) {
      if (a.active && abs(a.x - w.cam - 320) < 370) {
        c.beginPath()
        c.ellipse(
          round(a.x - 4),
          (w.stage < 7 ? street(a.x) : 288) + (a.z || a.lane || 0),
          14,
          3,
          0,
          0,
          Math.PI * 2,
        )
        c.fill()
      }
    }
    c.restore()
  }
  function water(w, ash, start, width) {
    const t = w.time
    rect(start, 300, width, 60, ash ? '#163045c9' : '#176d93d9')
    for (let i = 0; i < 60; i += ash ? 5 : 2) {
      const shimmer = sin(i * 32 + t * 3) * 6
      const slot = ash ? 60 + sin(t) * 17 : 106
      rect(
        start + slot + shimmer - i * 0.4,
        300 + i,
        22 + (i % 13),
        2,
        ash ? '#ff865663' : '#ffe89796',
      )
      rect(start, 300 + i, width, 1, ash ? '#15152c55' : '#2aa6ba88')
    }
    for (let i = 0; i < width / 12; i++) {
      const x = (i * 83 + t * 9) % (width - 14)
      rect(
        start + x,
        299 + round(sin(t * 2 + i) * 2),
        13,
        2,
        ash ? '#db8462' : '#b2f5eb',
      )
      rect(start + x, 305 + ((i * 33) % 52), 8, 1, '#fdf2b966')
    }
    for (const a of w.fx.splashes) {
      const r = (t - a.time) * 42
      rect(a.x - w.cam - r, 303, 6, 1, '#ffe8ba')
      rect(a.x - w.cam + r, 303, 6, 1, '#ffe8ba')
    }
  }
  // Firelight adds linearly. Stamp the individual glows into a small
  // light map and blend it once at the selected output resolution.
  const heat = document.createElement('canvas')
  heat.width = 320
  heat.height = 180
  const burn = heat.getContext('2d')
  burn.globalCompositeOperation = 'lighter'
  const ember = document.createElement('canvas')
  ember.width = ember.height = 64
  const pen = ember.getContext('2d')
  function flare(color) {
    const g = pen.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    pen.clearRect(0, 0, 64, 64)
    pen.fillStyle = g
    pen.fillRect(0, 0, 64, 64)
    const stamp = document.createElement('canvas')
    stamp.width = stamp.height = 64
    stamp.getContext('2d').drawImage(ember, 0, 0)
    return stamp
  }
  const hearth = flare('#fe733432'),
    soot = flare('#32293e48')
  function light(w, ash, gloom) {
    const { time: t, cam, fx } = w
    c.save()
    if (!w.inside) {
      c.translate(-cam, 0)
      c.globalCompositeOperation = 'multiply'
      if (gloom) {
        c.globalAlpha = gloom
        rect(
          cam,
          0,
          640,
          360,
          w.stage >= 10 ? '#8a7799' : ash ? '#d69d9d' : '#b8a3ad',
        )
        if (!ash)
          for (const a of w.fleet.ships) {
            const x = a.x - 96
            path(
              [
                [x, 0],
                [x + 242, 0],
                [x + 105, 360],
                [x - 154, 360],
              ],
              '#685d8880',
            )
          }
      }
      for (const x of [22, 193, 412, 730, 917, 1112, 1435]) {
        if (abs(x - cam - 320) < 441) glow(x - 30, 283, 85, '#424c847d')
      }
      c.globalAlpha = 1
      c.globalCompositeOperation = ash ? 'lighter' : 'screen'
      if (!ash) {
        c.globalAlpha = (1 - gloom) * 0.84
        for (let j = 0; j < 13; j++) {
          const x = 86 + j * 149 + sin(t + j) * 4
          path(
            [
              [x, 0],
              [x + 28, 0],
              [x - 117, 288],
              [x - 168, 288],
            ],
            '#ffe8980c',
          )
          path(
            [
              [x + 41, 0],
              [x + 49, 0],
              [x - 98, 288],
              [x - 112, 288],
            ],
            '#ffe89809',
          )
        }
        glow(cam + 465, 79, 270, '#ffca503d')
        c.globalAlpha = 1
        for (const a of w.town.buildings)
          if (a.damage && a.x < 1500 && abs(a.x - cam - 320) < 470)
            glow(a.x, 252, round(118 + sin(t * 9 + a.x) * 8), '#e8642266')
      } else {
        burn.clearRect(0, 0, 320, 180)
        for (const a of w.town.buildings) {
          const x = (a.x - cam) / 2
          if (x < -65 || x > 385) continue
          const r = round(61 + sin(t * 9 + a.x) * 4)
          burn.drawImage(hearth, round(x) - r, 130 - r, 2 * r, 2 * r)
          for (let j = 0; j < 6; j++) {
            const v = (t * 0.25 + j / 6) % 1
            const radius = round(19 + v * 28)
            burn.drawImage(
              soot,
              round(x + v * 25) - radius,
              round(103 - v * 107) - radius,
              2 * radius,
              2 * radius,
            )
          }
        }
        c.drawImage(heat, cam, 0, 640, 360)
      }
      c.globalAlpha = 1
      c.globalCompositeOperation = 'source-over'
      for (let i = 0; i < 180; i += reduced.matches ? 4 : 1) {
        const y = (i * 43 + t * (9 + (i % 21))) % 360
        const x =
          ((i * 143 + t * (8 + (i % 9)) + sin(t * 2 + i) * 9) % 3860) - 200
        if (abs(x - cam - 320) > 339) continue
        rect(x, y, 2, 2, ash ? (i % 2 ? '#ffbb73' : '#c4a9a5') : '#fff19d')
        if (!ash && i % 3 === 0)
          rect(x, y, round(4 * sin(i + t * 5)), 3, '#73973d')
      }
      if (w.stage < 7)
        for (const a of w.fleet.ships) {
          if (!w.invasion) break
          c.globalAlpha = ease((w.invasion - 2) / 1.5)
          for (let j = 0; j < 8; j++) {
            const age = (t + j * 0.31) % 2.48
            glow(
              a.x - 75 - age * 32,
              a.y - age * 18,
              round(13 + age * 11),
              '#221d2e95',
            )
          }
        }
      c.globalAlpha = 1
      for (let j = 0; j < fx.particles.length; j++) {
        const a = fx.particles[j]
        if (
          !a.active ||
          abs(a.x - cam - 320) > 392 ||
          (reduced.matches && j % 3)
        )
          continue
        c.globalAlpha = 1 - a.anim / a.life
        if (a.state === 'dust') glow(a.x, a.y, 12, '#bb987545')
        if (a.state === 'spray') rect(a.x, a.y, 3, 3, '#ffcbaa')
        if (a.state === 'beam') {
          c.save()
          c.translate(a.x, a.y)
          c.rotate(a.vy === 0 ? 0 : a.anim * a.vx * 0.04)
          rect(-a.width / 2, -6, a.width, 6, '#492231')
          rect(-a.width / 2, -6, a.width, 1, '#ca7840')
          c.restore()
        }
      }
      c.globalAlpha = 1
    } else if (w.room) {
      c.globalCompositeOperation = 'screen'
      glow(270, 223, 88, '#ffad477a')
      glow(77, 240, 128 + round(6 * sin(t * 9)), '#ff78456d')
    }
    c.restore()
  }
  return { light, air, birds, water, shadows, haze }
}
