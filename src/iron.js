// Armour cut on a 75 by 80 pixel grid. The pin of each segment lies
// on its centre line. All three angles share a waist and a visor pivot.
const plates = []
export function plate(id) {
  if (plates[id]) return plates[id]
  const a = document.createElement('canvas'),
    c = a.getContext('2d')
  a.width = 76
  a.height = 80
  const ink = '#100f21',
    dark = '#1e2036',
    iron = '#39374d',
    metal = '#5a5262',
    rim = '#917373',
    brass = '#cf804c',
    lit = '#ffcb74'
  function b(col, x, y, w, h) {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  function poly(col, ...pts) {
    for (let y = 0; y < 80; y++) {
      const edges = []
      for (let i = 0; i < pts.length; i += 2) {
        const j = (i + 2) % pts.length
        if (pts[i + 1] > y === pts[j + 1] > y) continue
        edges.push(
          Math.round(
            pts[i] +
              ((pts[j] - pts[i]) * (y - pts[i + 1])) /
                (pts[j + 1] - pts[i + 1]),
          ),
        )
      }
      edges.sort((a, b) => a - b)
      for (let i = 0; i < edges.length; i += 2)
        b(col, edges[i], y, edges[i + 1] - edges[i] + 1, 1)
    }
  }
  function disc(x, y, r, col) {
    for (let i = -r; i <= r; i++) {
      const s = Math.round(Math.sqrt(r * r - i * i))
      b(col, x - s, y + i, 2 * s + 1, 1)
    }
  }
  function joint(x, y, r) {
    for (const [i, col] of [ink, rim, iron, ink, metal, dark].entries())
      disc(x, y, r - i * 2, col)
    b(brass, x - 3, y - 3, 6, 6)
    b(lit, x - 3, y - 3, 6, 1)
  }
  if (id >= 6) {
    const turn = id - 6,
      x = 38 + [0, 15, 25][turn]
    for (let j = 0; j < 3; j++) {
      b(ink, 23 + j * 6, 5 + j * 2, 5, 25)
      b(metal, 24 + j * 6, 6 + j * 2, 1, 22)
      b(brass, 23 + j * 6, 8 + j * 2, 5, 1)
    }
    for (let j = 0; j < 5; j++) {
      const l = 18 + j,
        r = 57 - j,
        y = 49 + j * 6
      poly(ink, l, y, r, y, r - 3, y + 7, 39, y + 11, l + 2, y + 7)
      poly(iron, l + 2, y, r - 1, y, r - 3, y + 4, 40, y + 7, l + 2, y + 5)
      b(dark, l + 2, y, 11 + turn * 4, 5)
      b(brass, r - 5, y + 1, 2, 2)
    }
    poly(ink, 4, 22, 20, 10, 52, 9, 73, 25, 64, 56, 42, 65, 12, 54)
    poly(metal, 6, 23, 22, 11, 50, 10, 70, 25, 60, 48, 39, 56, 11, 49)
    poly(dark, 6, 25, 29, 14, 41, 20, 54, 54, 40, 62, 12, 52)
    poly(iron, 9, 25, 33, 30, 48, 55, 38, 58, 13, 46)
    for (let i = 0; i < 4; i++) {
      const y = 32 + 5 * i
      poly(ink, 13 + i, y, 31, y + 4, 34, y + 7, 14 + i, y + 3)
      b(i % 2 ? brass : rim, 16 + i, y + 2, 3, 1)
    }
    poly(rim, 26, 12, 43, 6, 56, 10, 70, 23, 44, 16)
    poly(iron, 24, 14, 43, 7, 56, 12, 70, 26, 53, 42, 42, 35)
    poly(
      ink,
      x - 13,
      32,
      x - 9,
      22,
      x + 6,
      21,
      x + 12,
      29,
      x + 8,
      46,
      x,
      53,
      x - 11,
      45,
    )
    poly(
      metal,
      x - 14,
      30,
      x - 7,
      19,
      x + 5,
      18,
      x + 12,
      28,
      x + 8,
      30,
      x - 3,
      27,
    )
    poly(dark, x - 10, 28, x - 6, 21, x + 5, 20, x + 10, 27, x + 1, 25)
    poly(iron, x - 8, 36, x + 8, 34, x + 6, 44, x, 49, x - 7, 43)
    for (let i = -4; i <= 4; i += 2) b(ink, x + i, 37, 1, 8 - Math.abs(i))
    b('#be4933', x - 8, 31, 17, 2)
    b(lit, x - 5, 31, 4, 1)
    b(lit, x + 3, 31, 4, 1)
    b(brass, x + 1, 21, 1, 6)
    for (let i = 0; i < 6; i++) b(brass, 21 + 5 * i, 18 - i, 1, 1)
  } else if (id === 0) {
    poly(ink, 0, 47, 7, 22, 28, 9, 56, 17, 72, 46, 55, 68, 19, 60)
    poly(metal, 2, 44, 9, 23, 29, 11, 53, 17, 67, 42, 26, 35)
    poly(iron, 4, 41, 12, 24, 30, 14, 46, 18, 28, 28, 25, 42)
    poly(dark, 3, 44, 27, 34, 60, 41, 53, 63, 24, 57)
    poly(brass, 4, 44, 27, 34, 62, 41, 59, 43, 27, 36, 4, 46)
    joint(41, 46, 15)
  } else if (id === 2) {
    poly(ink, 0, 36, 8, 13, 38, 12, 54, 32, 72, 46, 75, 72, 0, 72)
    poly(iron, 3, 35, 10, 15, 36, 15, 49, 36, 69, 49, 72, 61, 3, 61)
    poly(metal, 29, 30, 42, 28, 67, 47, 48, 46)
    for (let j = 0; j < 6; j++) {
      b(dark, j * 12 + 2, 53, 9, 15)
      b(rim, j * 12 + 2, 53, 9, 2)
    }
    joint(19, 31, 14)
  } else if (id === 1) {
    joint(38, 22, 22)
    for (let j = 0; j < 4; j++) {
      const x = 6 + j * 16,
        y = 36 + Math.abs(j - 2) * 4
      b(ink, x, y, 16, 32)
      b(iron, x + 2, y + 1, 12, 26)
      b(brass, x + 2, y + 1, 11, 2)
      b(dark, x + 2, y + 15, 12, 3)
    }
  } else {
    const w = id === 3 ? 12 : 19
    b(ink, 26, 7, 25, 63)
    for (let j = 0; j < 4; j++) {
      b(j % 2 ? metal : dark, 24 + j * 7, 12, 5, 54)
      b(brass, 24 + j * 7, 45, 5, 4)
    }
    joint(38, 65, 12)
    poly(ink, 36 - w, 11, 40 + w, 11, 37 + w, 47, 43, 60, 30, 59, 39 - w, 45)
    poly(iron, 39 - w, 13, 38 + w, 13, 35 + w, 46, 39, 55, 42 - w, 45)
    poly(metal, 40, 16, 37 + w, 14, 35 + w, 43, 42, 50)
    poly(dark, 41 - w, 15, 33, 20, 36, 53, 42 - w, 43)
    for (let i = 0; i < 3; i++) b(ink, 36, 26 + i * 5, w - 1, 3)
    b(brass, 39 - w, 19, 2 * w - 1, 2)
    b(brass, 35 + w, 23, 1, 18)
    joint(38, 12, 12)
  }
  return (plates[id] = a)
}
