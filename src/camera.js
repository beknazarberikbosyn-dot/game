import { ease } from './machines.js'
const limit = (x, low, high) => Math.max(low, Math.min(high, x))
export function cameraStep(w, dt) {
  const { stage: s, cut, elapsed: u, cam, line } = w
  let x = 320,
    y = 180,
    zoom = 1
  if (w.note && w.activity) {
    x = w.p.x - cam + 12
    y = 240
    zoom = 1.58
  }
  if (line >= 0) {
    zoom = 1.72
    x = w.actorX - (w.inside ? 0 : cam) + 18
    y = 238
    if (s === 3 || s === 6) x = line === 2 ? 399 : 353
    if (s === 8) {
      x = (line === 0 || line === 4 || line === 6 ? 1934 : 1890) - cam
      zoom = 2.12
    }
  }
  switch (cut) {
    case 'letter':
      x = w.p.x - cam + 23
      y = 180 + 57 * ease(u / 3)
      zoom = 1 + 0.84 * ease(u / 3.1)
      break
    case 'welcome':
      x = 149 + 185 * ease(u / 3)
      y = 218
      zoom = 1.44
      break
    case 'arrival': {
      const pan = ease((u - 2) / 2.6)
      x = 365 - 125 * pan + ease((u - 5) / 4) * 94
      y = 235 - 146 * pan + 105 * ease((u - 6) / 3)
      zoom = 1.63 - 0.63 * ease((u - 2) / 4)
      break
    }
    case 'crush':
      if (u < 3.4) {
        x = 370
        y = 229
        zoom = 1.65 - 0.65 * ease((u - 2) / 1.4)
      } else if (u >= 7) {
        x = 210 + 191 * ease((u - 11) / 6) - 41 * ease((u - 18) / 5)
        y = 243
        zoom =
          1.95 -
          0.65 * ease((u - 11) / 6) +
          0.74 * ease((u - 17) / 5) -
          0.9 * ease((u - 23) / 4)
      }
      break
    case 'mages':
      x = 1645 - cam - 211 * ease((u - 2.5) / 4) + 146 * ease((u - 8) / 4)
      y = 242 - 77 * ease((u - 3) / 3) + 64 * ease((u - 10) / 3)
      zoom =
        1 +
        0.62 * ease(u / 2) -
        0.62 * ease((u - 2) / 3) +
        0.25 * ease((u - 10) / 3)
      break
    case 'farewell':
      x = 1902 - cam
      y = 237
      zoom = 1.93
      break
    case 'river':
      x = w.actorX - cam
      y = 240 - 92 * ease((u - 2) / 3) + 134 * ease((u - 6) / 2)
      zoom =
        1.72 -
        0.72 * ease((u - 2) / 3) +
        0.75 * ease((u - 6) / 2) -
        0.75 * ease((u - 12) / 3)
      break
    case 'end':
      x = w.p.x - cam - 25
      y = 236
      zoom = 1 + 1.15 * ease(u / 4) - 1.15 * ease((u - 6) / 8)
      break
  }
  const lens = w.lens
  const k = 1 - Math.exp(-dt * 4.5)
  lens.zoom += (zoom - lens.zoom) * k
  lens.x += (x - lens.x) * k
  lens.y += (y - lens.y) * k
}
export function frame(c, w, hit, reduce) {
  const { x, y, zoom } = w.lens
  const impulse = hit < 0 ? 0 : Math.max(0, 1 - hit * 2)
  const force = reduce ? 0 : Math.max(impulse, Math.min(1, w.fx.shock) * 0.29)
  const z = reduce ? 1 : zoom + 0.055 * force
  const dx = limit(320 - z * x, 640 * (1 - z) + 9 * force, -9 * force)
  const dy = limit(180 - z * y, 360 * (1 - z) + 6 * force, -6 * force)
  c.translate(
    Math.round(dx + Math.sin(w.time * 86) * 8 * force),
    Math.round(dy + Math.cos(w.time * 96) * 6 * force),
  )
  c.scale(z, z)
}
