// Pixel layers are built once, on a separate grid from the moving actors.
const cache = new Map()
const { floor, round, sin, cos, sqrt } = Math
function layer(key, w, h, paint) {
  if (!cache.has(key)) {
    const el = document.createElement('canvas')
    el.width = w
    el.height = h
    paint(el.getContext('2d'))
    cache.set(key, el)
  }
  return cache.get(key)
}
function box(c, col, x, y, w, h) {
  c.fillStyle = col
  c.fillRect(round(x), round(y), round(w), round(h))
}
function oval(c, col, x, y, rx, ry) {
  for (let j = -ry; j <= ry; j++) {
    const a = round(rx * sqrt(1 - (j * j) / (ry * ry)))
    box(c, col, x - a, y + j, 1 + 2 * a, 1)
  }
}
function cloud(mode, seed) {
  const pal = [
    ['#e29780', '#fbb581', '#ffdc9c', '#ffefbd'],
    ['#5d384b', '#894150', '#b1544f', '#da7053'],
    ['#202847', '#2e4060', '#425a79', '#6d87a0'],
  ][mode]
  return layer('cloud' + mode + seed, 149, 50, (c) => {
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 19; i++) {
        const a = sin(i * 2.1 + seed * 4)
        const h = round((13 + 6 * a) * sin((i / 18) * Math.PI)) + 3
        const y = 42 - h - j * 2 + round(3 * sin(i * 0.47 + seed))
        oval(c, pal[j], 12 + i * 7, y, 11 + (i % 4), Math.max(1, h - j * 2 + 3))
      }
    }
    for (let i = 0; i < 10; i++)
      oval(
        c,
        pal[2],
        22 + i * 11,
        31 + round(5 * sin(i * 1.4 + seed)),
        10,
        3 + (i % 4),
      )
    for (let i = 0; i < 21; i++)
      box(c, pal[i % 3], (i * 43) % 124, 36 + (i % 13), 7 + (i % 17), 1)
  })
}
export function smoke(c, x, y, t, scale = 1, night = false) {
  c.save()
  for (let j = 0; j < 13; j++) {
    const u = (t * 0.28 + j / 13 + 20) % 1
    c.globalAlpha = (1 - u) * 0.75
    const radius = round(2 + u * 11)
    const a = x - scale * (u * u * 55 + sin(12 * u - t) * u * 7),
      b = y - scale * u * 49
    const puff = layer('puff' + radius + night, 28, 28, (p) => {
      oval(p, night ? '#445470' : '#af8580', 14, 14, radius, radius)
      oval(
        p,
        night ? '#77839a' : '#f6d2ad',
        12,
        12,
        radius - 1,
        radius - 2 || 1,
      )
    })
    c.drawImage(
      puff,
      round(a - 14 * scale),
      round(b - 14 * scale),
      round(28 * scale),
      round(28 * scale),
    )
  }
  c.restore()
}
function ridge(mode, n) {
  const colors = mode
    ? ['#9f4e50', '#743745', '#4a293e']
    : ['#c9b59b', '#839c92', '#466e69']
  return layer('ridge' + mode + n, 550, 160, (c) => {
    for (let i = 0; i < 550; i++) {
      const peak =
        43 +
        n * 21 +
        17 * sin(i * 0.038 + n * 5) +
        6 * sin(i * 0.087) +
        3 * cos(i * 0.21) +
        1.4 * sin(i * 0.97)
      box(c, colors[n], i, peak, 1, 160)
      if (n === 0 || n === 1) {
        const top = peak + 2 + sin(i * 0.55) * 3
        box(
          c,
          mode ? '#fa765544' : '#ffe0b484',
          i,
          top,
          1,
          Math.max(0, 7 * cos(i * 0.041 + 1) + 3 * sin(i * 0.34)),
        )
      }
      if (n > 0 && i % 3 === 0) {
        const h = round(3 + (8 * (1 + sin(i * 4.1)) * n) / 2)
        for (let k = 0; k < h; k++) {
          const w = floor(k / 5) + (k % 2)
          box(c, colors[n], i - w, peak - h + k, 1 + 2 * w, 1)
        }
      }
    }
  })
}
function town() {
  return layer('city', 480, 153, (c) => {
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 32; i++) {
        const x = i * 16 - 5 + j * 7,
          y = round(60 + j * 28 + sin(i * 4.6 + j) * 13)
        const wall = j ? '#142339' : '#283c56',
          roof = j ? '#0b172e' : '#203550'
        box(c, wall, x, y, 18, 96)
        box(c, roof, x + 12, y, 5, 96)
        box(c, roof, x - 1, y - 2, 19, 3)
        if (i % 5 === 2) {
          for (let h = 0; h < 24; h++)
            box(c, roof, x + 8 - h / 3, y - 26 + h, 1 + h * 0.67, 1)
          box(c, roof, x + 8, y - 32, 1, 10)
          oval(c, '#efb773', x + 8, y + 7, 4, 4)
          box(c, roof, x + 8, y + 4, 1, 4)
          box(c, roof, x + 6, y + 7, 3, 1)
        }
        for (let r = 0; r < 6; r++)
          for (let q = 0; q < 3; q++)
            if (sin(i * 7 + r * 35 + q * 2.1) > 0.08)
              box(
                c,
                (i + r) % 3 ? '#b4845b' : '#ffcb7a',
                x + 2 + 4 * q,
                y + 14 + r * 6,
                2,
                3,
              )
      }
    for (let i = 0; i < 480; i += 25) {
      box(c, '#0e192c', i, 99, 26, 6)
      for (let a = 0; a < 9; a++) {
        box(c, '#111b30', i + a, 104, 1, 45 - a * 5)
        box(c, '#111b30', i + 24 - a, 104, 1, 45 - a * 5)
      }
      box(c, '#ffd193', i, 96, 2, 2)
    }
  })
}
// 0 morning, 1 burning valley, 2 industrial night.
export function horizon(c, mode, t, cam = 0) {
  const night = mode === 2
  c.save()
  c.imageSmoothingEnabled = false
  if (!night) c.scale(2, 2)
  const colors = [
    ['#36769a', '#73b9c3', '#ffdfa0', '#ffad74'],
    ['#201b36', '#51324b', '#db614e', '#ffac62'],
    ['#0a1431', '#213154', '#537596', '#8fa0aa'],
  ][mode]
  const sky = layer('sky' + mode, 320, 180, (p) => {
    for (let y = 0; y < 180; y++) {
      const f = Math.min(2.99, y / 36),
        i = floor(f)
      const rgb = [1, 3, 5].map((k) => {
        const a = parseInt(colors[i].slice(k, k + 2), 16)
        return (
          a +
          ((parseInt(colors[i + 1].slice(k, k + 2), 16) - a) *
            floor((f - i) * 15)) /
            15
        )
      })
      p.fillStyle = 'rgb(' + rgb.map(round).join(',') + ')'
      p.fillRect(0, y, 320, 1)
    }
    if (night)
      for (let i = 1; i < 84; i++)
        box(p, '#ffe5c3', (i * 73) % 320, (i * i) % 54, 1, 1)
  })
  c.drawImage(sky, 0, 0)
  if (night) {
    c.drawImage(sky, 320, 0)
    box(c, '#172033', 0, 114, 640, 168)
  }
  const sun = night ? 296 : 234
  oval(
    c,
    night ? '#cfe6df' : mode ? '#ffb169' : '#fff4c0',
    sun,
    night ? 26 : 52,
    night ? 12 : 19,
    night ? 12 : 19,
  )
  for (let i = 0; i < (night ? 14 : 8); i++) {
    const x =
      ((i * 113 + t * (3 + (i % 4)) + 1300 - cam * 0.051) %
        (night ? 810 : 460)) -
      135
    const y = ((i * 21) % 76) - 12
    const w = 54 + (i % 4) * 18
    c.drawImage(cloud(mode, i % 4), round(x), y, w, round(w * 0.29))
  }
  if (!night) {
    for (let j = 0; j < 3; j++)
      c.drawImage(ridge(mode, j), -round(cam * (0.012 + j * 0.021)), 9)
  } else {
    const offset = round(cam * 0.26) % 480
    for (let i = -1; i < 3; i++) {
      const x = i * 480 - offset
      if (x > 640 || x < -480) continue
      c.drawImage(town(), x, 0)
      for (const [a, b] of [
        [24, 38],
        [38, 44],
        [138, 32],
        [153, 35],
        [273, 48],
        [398, 26],
      ]) {
        if (x + a < -6 || x + a > 709) continue
        box(c, '#182337', x + a, b, 6, 89 - b)
        box(c, '#3d4351', x + a, b, 2, 89 - b)
        box(c, '#11192a', x + a - 1, b, 8, 3)
        smoke(c, x + a + 3, b, t + a, 0.67, true)
      }
    }
  }
  c.restore()
}
