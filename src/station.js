import { horizon, smoke } from './horizon.js'
import { smooth } from './figure.js'
import { threshold, gate } from './customs.js'

// Both the travelling inspection shot and the playable platform use
// this track. The last car's open door stays at the same world X.
export function platform(c, images, cam, t, inspection, paint, lang) {
  const { r, seal, glow } = paint
  c.save()
  horizon(c, 2, t, cam)
  c.restore()
  r(0, 151, 640, 89, '#161629')
  c.save()
  c.translate(-cam, 0)
  r(cam, 216, 640, 144, '#201e30')
  for (let j = 0; j < 14; j++) {
    const y = 222 + j * 10
    for (
      let x = Math.floor(cam / 55) * 55 - 55 + (j % 2) * 27;
      x < cam + 640;
      x += 55
    ) {
      r(x, y, 54, 9, (x + j) % 3 ? '#393144' : '#31293a')
      r(x, y, 53, 1, '#635065')
    }
  }
  for (const a of [185, 520, 773]) {
    for (let i = 0; i < 36; i++) {
      const y = 242 + i * 3
      const dx = Math.sin(5 * i + t * 3) * 13
      r(a + dx - 19, y, 23 + Math.cos(i * 4) * 18, 2, '#f9a04c47')
    }
  }
  for (let j = 0; j < 3; j++) {
    const x = threshold + (j - 2) * 550
    if (x < cam - 355 || x > cam + 1000) continue
    // Roof, suspension, wheels and brass joints.
    r(x - 306, 198, 558, 23, '#161623')
    for (const k of [-256, -211, 136, 182]) {
      for (const [radius, col] of [
        [24, '#100e1c'],
        [21, '#786152'],
        [19, '#282333'],
        [9, '#715044'],
        [5, '#171723'],
      ]) {
        c.fillStyle = col
        c.beginPath()
        c.arc(x + k, 218, radius, 0, Math.PI * 2)
        c.fill()
      }
      for (let spoke = 0; spoke < 8; spoke++) {
        c.save()
        c.translate(x + k, 218)
        c.rotate((spoke * Math.PI) / 4)
        r(-1, 8, 3, 12, '#755342')
        r(-1, 10, 1, 9, '#9c785b')
        c.restore()
      }
      r(x + k - 11, 215, 26, 3, '#b57948')
    }
    for (const k of [-256, 136]) {
      r(x + k - 4, 212, 54, 8, '#1c1c2c')
      r(x + k - 4, 213, 54, 2, '#935934')
      r(x + k - 2, 215, 4, 4, '#cca768')
      r(x + k + 43, 215, 4, 4, '#cca768')
    }
    r(x - 307, 69, 536, 139, '#121525')
    for (let i = 0; i < 52; i++) {
      const l = x - 301 + i * 10
      r(l, 81, 9, 115, ['#6b392c', '#784635', '#60342e'][i % 3])
      r(l, 81, 2, 105, '#91553a')
      r(l + 5, 90 + ((i * 23) % 60), 1, 34, '#412634')
      for (let m = 0; m < 4; m++)
        r(
          l + 2 + ((m + i) % 5),
          88 + ((m * 23 + i * 61) % 92),
          1,
          3 + ((m * i) % 8),
          '#ae714443',
        )
    }
    for (let k = -281; k < 220; k += 62) {
      const l = x + k
      r(l, 80, 7, 118, '#221f29')
      r(l, 84, 2, 108, '#986443')
      for (let y = 90; y < 190; y += 28) r(l + 2, y, 2, 2, '#efa45e')
      if (k < -95 || k > 60) {
        r(l + 11, 99, 46, 61, '#241827')
        r(l + 14, 103, 40, 53, '#142537')
        r(l + 16, 105, 36, 31, '#243749')
        r(l + 16, 106, 2, 44, '#496179')
        r(l + 32, 104, 3, 54, '#131521')
        for (let n = 0; n < 16; n++) r(l + 16 + n, 126 - n, 4, 2, '#58708855')
        r(l + 15, 104, 38, 3, '#121626')
        r(l + 14, 131, 40, 3, '#120f19')
        r(l + 10, 159, 48, 2, '#d2884c')
      }
    }
    for (const y of [73, 192, 201]) {
      r(x - 307, y, 536, 8, '#27202b')
      r(x - 307, y, 536, 2, '#aa7148')
      for (let k = 0; k < 530; k += 14) r(x - 305 + k, y + 3, 2, 2, '#8b684b')
    }
    for (let k = 0; k < 6; k++)
      r(
        x - 312 + k * 2,
        72 - k * 2,
        546 - k * 4,
        2,
        ['#120f20', '#2d2d42', '#484353', '#565165', '#655866', '#aa8770'][k],
      )
    const open = inspection ? smooth((t - [11, 15, 24][j]) / 0.84) : 1
    r(x - 53, 87, 106, 110, '#19121c')
    if (j < 2 && open) {
      for (let k = 0; k < 3; k++)
        c.drawImage(
          images.carriage,
          0,
          172,
          53,
          80,
          x - 51 + k * 34,
          124 + (k % 2) * 14,
          35,
          62,
        )
    }
    const door = x - 48 - 100 * open
    r(door, 87, 98, 109, '#261b24')
    for (let i = 0; i < 9; i++) {
      r(door + 4 + i * 10, 92, 9, 100, '#532d29')
      r(door + 5 + i * 10, 93, 1, 98, '#824334')
    }
    for (let i = 0; i < 92; i++) r(door + 2 + i, 184 - i, 4, 8, '#382330')
    seal(door + 49, 142)
    r(door + 87, 135, 4, 13, '#dea15a')
    for (let i = 0; i < 4; i++) {
      r(x - 48 - i * 2, 198 + i * 10, 96 + i * 4, 11, '#252332')
      r(x - 48 - i * 2, 198 + i * 10, 96 + i * 4, 2, '#866856')
    }
    for (const k of [-235, 0, 163]) {
      r(x + k - 10, 67, 20, 4, '#312033')
      r(x + k - 2, 67, 4, 14, '#a56941')
      r(x + k - 9, 76, 18, 4, '#c18853')
      r(x + k - 6, 78, 12, 17, '#161424')
      r(x + k - 4, 80, 8, 12, '#ffdf83')
      glow(x + k, 87, 52, 0.46)
    }
    smoke(c, x - 206, 230, t, 0.78, true)
  }
  // Lit customs arch, closed grille and striped stopping bar.
  const g = gate + 24
  r(g - 114, 67, 258, 182, '#2b2736')
  for (let j = 0; j < 16; j++)
    for (let i = 0; i < 10; i++)
      r(
        g - 114 + i * 25 + (j % 2) * 12,
        69 + j * 11,
        24,
        10,
        (i + j) % 3 ? '#52363c' : '#684245',
      )
  r(g - 85, 118, 191, 125, '#0d1323')
  for (let i = 0; i < 16; i++) {
    r(g - 85 + i * 12, 119, 5, 125, '#343247')
    r(g - 85 + i * 12, 119, 1, 125, '#89706a')
  }
  r(g - 122, 58, 268, 12, '#161529')
  r(g - 122, 58, 268, 3, '#ca8650')
  r(g - 97, 79, 205, 31, '#201b29')
  seal(g - 66, 94)
  c.fillStyle = '#ffdb91'
  c.font = 'bold 16px serif'
  c.fillText(lang ? 'CUSTOMS' : 'ТАМОЖНЯ', g - 32, 100)
  for (const h of [119, 238, 303]) {
    r(g - 10, h, 18, 43, '#231b2a')
    r(g - 6, h + 4, 10, 19, '#ffc164')
    glow(g, h + 13, 43)
  }
  for (let i = 0; i < 10; i++)
    r(g - 6, 239 + i * 10, 12, 10, i % 2 ? '#bd4433' : '#ffd997')
  c.restore()
}
