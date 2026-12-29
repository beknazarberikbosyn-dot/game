import { spells } from './spells.js'
import { clamp } from './world.js'

export function rail(canvas, w, images, lang) {
  const c = canvas.getContext('2d'),
    s = canvas.width / 640,
    t = w.time,
    intro = w.stage === 12,
    end = w.stage === 14
  c.save()
  c.setTransform(s, 0, 0, s, 0, 0)
  c.imageSmoothingEnabled = false
  if (intro && t < 5) {
    const zoom = 1 + clamp((5 - t) / 1.6, 0, 1) * 0.75
    c.translate(320, 180)
    c.scale(zoom, zoom)
    c.translate(-320, -180)
  }
  const ink = '#101226',
    gold = '#da9951',
    light = '#ffda8d',
    iron = '#354257',
    wood = '#713d32'
  function r(x, y, a, b, col) {
    c.fillStyle = col
    c.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b))
  }
  function line(x, y, u, v, d, col) {
    const count = Math.max(Math.abs(u - x), Math.abs(v - y), 1)
    for (let i = 0; i <= count; i++)
      r(
        x + ((u - x) * i) / count - d / 2,
        y + ((v - y) * i) / count - d / 2,
        d,
        d,
        col,
      )
  }
  function disk(x, y, d, col) {
    for (let i = -d; i <= d; i++) {
      let a = Math.round(Math.sqrt(d * d - i * i))
      r(x - a, y + i, a * 2 + 1, 1, col)
    }
  }
  function glow(x, y, d) {
    const g = c.createRadialGradient(x, y, 1, x, y, d)
    g.addColorStop(0, '#ffab4788')
    g.addColorStop(1, '#ff862000')
    r(x - d, y - d, d * 2, d * 2, g)
  }
  function label(str, x, y, size = 11, col = light) {
    c.fillStyle = col
    c.textAlign = 'center'
    c.font = 'bold ' + size + 'px monospace'
    c.fillText(str, x, y)
  }
  function seal(x, y) {
    for (let i = 0; i < 4; i++)
      for (const a of [-1, 1])
        r(x + (a < 0 ? -34 + i * 5 : 5), y - 7 + i * 4, 29 - i * 5, 2, gold)
    disk(x, y, 13, gold)
    disk(x, y, 10, ink)
    for (const a of [-1, 1]) {
      line(x, y - 14, x + 6 * a, y, 3, light)
      line(x, y + 14, x + 6 * a, y, 3, light)
    }
  }
  function lamp(x, y) {
    r(x - 6, y - 4, 13, 22, ink)
    r(x - 4, y, 9, 13, gold)
    r(x - 2, y, 5, 13, '#fffac2')
    r(x - 8, y - 3, 17, 3, gold)
    glow(x, y + 6, 65)
  }
  function box(x, y, a) {
    r(x, y, a, a, ink)
    r(x + 2, y + 2, a - 4, a - 4, wood)
    for (let i = 4; i < a - 3; i += 7) r(x + i, y + 2, 2, a - 5, '#452733')
    for (let i of [2, a - 6]) {
      r(x + i, y, 4, a, '#ab6341')
      r(x, y + i, a, 4, '#ab6341')
    }
    line(x + 4, y + 4, x + a - 4, y + a - 4, 4, '#c77b48')
    r(x + 6, y + 8, 9, 6, '#eec384')
  }
  function cart(x) {
    for (const a of [6, 57]) {
      disk(x + a, 235, 9, ink)
      disk(x + a, 235, 5, iron)
      disk(x + a, 235, 2, gold)
    }
    r(x, 224, 65, 7, ink)
    r(x, 224, 65, 2, gold)
    r(x, 185, 4, 42, iron)
    r(x - 5, 182, 10, 4, gold)
    box(x + 6, 192, 32)
    box(x + 38, 200, 24)
  }
  function person(x, y, kind, face = 1, pose = '', i = 0) {
    c.save()
    c.translate(Math.round(x), Math.round(y))
    c.scale(face, 1)
    const hero = kind === 'wolf',
      uniform = ['gun', 'club', 'driver'].includes(kind),
      sit = pose === 'sit',
      low = pose === 'low',
      step = pose === 'walk' ? Math.round(9 * Math.sin(t * 14)) : 0
    const coat = hero
      ? '#31525b'
      : uniform
        ? kind === 'gun'
          ? '#773546'
          : '#334466'
        : ['#80403a', '#475669', '#816442', '#575078', '#456255', '#a56141'][
            i % 6
          ]
    const skin = ['#efad76', '#c57c50', '#f6bf8a'][i % 3],
      hair = hero ? '#291e2a' : ['#452833', '#9e6651', '#25192b'][i % 3]
    if (pose === 'fall')
      c.rotate(
        (w.p.x < 80 ? 1 : -1) * face * Math.min(1.57, Math.max(0, t - 1) * 1.7),
      )
    const bend = sit ? 15 : low ? 21 : Math.abs(step) * 0.25
    function limb(a, b, u, v, color) {
      line(a, b, u, v, 10, ink)
      line(a, b - 1, u, v - 1, 6, color)
    }
    for (const side of [-1, 1]) {
      const foot =
        pose === 'kick' && side === 1
          ? 43
          : sit
            ? 16 + side * 5
            : side * (7 + step)
      const fy = pose === 'kick' && side === 1 ? -28 : -4
      limb(4 * side, -25 + bend, foot, fy, iron)
      r(foot - 4, fy - 2, 13, 6, ink)
    }
    c.translate(0, Math.round(bend + Math.sin(t * 4 + i) * 0.8))
    r(-12, -48, 24, 27, ink)
    r(-10, -47, 20, 25, coat)
    r(-12, -32, 24, 10, coat)
    r(-12, -32, 24, 4, '#392334')
    r(4, -32, 5, 4, gold)
    r(3, -45, 2, 13, ink)
    for (let a = 0; a < 3; a++) r(6, -43 + a * 4, 2, 2, gold)
    r(-9, -65, 19, 18, ink)
    r(-6, -62, 15, 14, skin)
    r(7, -56, 4, 4, skin)
    r(-8, -64, 9, 13, hair)
    r(-8, -66, 18, 6, hair)
    r(5, -57, 5, 1, ink)
    if (!hero || !intro || t >= 4) r(7, -56, 2, 3, ink)
    if (uniform) {
      r(-11, -69, 22, 7, ink)
      r(-10, -68, 20, 4, coat)
      r(-8, -64, 20, 2, gold)
      r(0, -62, 15, 2, ink)
      r(4, -68, 4, 5, light)
      r(-12, -48, 9, 3, gold)
    } else if (hero) {
      for (let j = 0; j < 5; j++)
        line(-7 + j * 3, -63, -13 + j * 5, -68 - (j % 2) * 4, 5, hair)
      r(-12, -51, 23, 7, '#b9363e')
      r(-10, -50, 19, 2, '#f46847')
      line(-9, -48, -27, -40 + Math.sin(t * 7) * 4, 5, '#af3040')
    } else if (i % 2) r(-9, -67, 19, 5, coat)
    const hit = pose === 'hit',
      aim = pose === 'aim'
    const ax = hit ? 39 : aim ? 20 : pose === 'paper' ? 23 : 8,
      ay = hit
        ? w.move === 3
          ? -57
          : w.move === 2
            ? -13
            : -40
        : aim
          ? -42
          : -28
    limb(-7, -42, ax, ay, coat)
    r(ax - 2, ay - 4, 7, 7, skin)
    if (pose === 'paper') {
      r(ax, ay - 11, 13, 16, '#224753')
      r(ax + 3, ay - 8, 7, 6, light)
    }
    if (kind === 'gun' && pose !== 'hide') {
      r(ax, ay - 8, aim ? 24 : 8, 7, ink)
      r(ax, ay - 8, aim ? 24 : 8, 2, '#97a1aa')
      r(ax, ay, 5, 7, ink)
    }
    if (kind === 'club')
      line(ax, ay, ax + (aim ? 34 : 7), ay - (aim ? 4 : 27), 6, ink)
    if (hero && w.vine) {
      glow(ax, ay, 24)
      r(ax - 3, ay - 4, 9, 8, '#ff5342')
    }
    c.restore()
  }
  const sky = c.createLinearGradient(0, 0, 0, 210)
  sky.addColorStop(0, '#101632')
  sky.addColorStop(1, '#568297')
  r(0, 0, 640, 360, sky)
  for (let j = 0; j < 135; j++)
    r((j * 137) % 640, (j * j * 17) % 140, 1, 1, '#d5edff')
  disk(490, 55, 29, '#bce0e4')
  disk(478, 47, 26, '#192844')
  for (let j = 0; j < 26; j++) {
    const x = j * 29 - (intro ? (Math.min(4, t) * 47) % 29 : 0),
      y = 78 + ((j * j * 23) % 66)
    r(x, y, 26, 150, '#273552')
    r(x, y - 3, 10, 20, '#24304a')
    for (let k = 0; k < 6; k++)
      r(
        x + 4 + (k % 3) * 7,
        y + 8 + Math.floor(k / 3) * 10,
        3,
        5,
        k % 3 ? '#d98b53' : iron,
      )
  }
  const outside = intro && t >= 7 && t < 25
  if (outside) {
    for (let j = 0; j < 3; j++) {
      const x = j * 218 - 5
      r(x, 94, 210, 141, ink)
      r(x + 4, 101, 202, 118, '#4d3033')
      for (let a = 0; a < 11; a++) r(x + 4, 105 + a * 10, 201, 2, '#301f2a')
      for (let a = 8; a < 210; a += 48) {
        r(x + a, 100, 5, 119, iron)
        r(x + a, 103, 2, 2, gold)
      }
      for (const a of [34, 174]) {
        disk(x + a, 232, 27, ink)
        disk(x + a, 232, 19, iron)
        disk(x + a, 232, 13, ink)
        disk(x + a, 232, 6, gold)
      }
      r(x + 64, 113, 84, 106, ink)
      const door =
        x +
        65 -
        (j < 2
          ? clamp((t - 11 - j * 3) * 60, 0, 60)
          : clamp((t - 24) * 52, 0, 52))
      r(door, 114, 81, 104, '#25404b')
      seal(door + 40, 157)
      label(lang ? 'ORDGRAD' : 'ОРДГРАД', door + 40, 190)
      lamp(x + 22, 125)
    }
    r(0, 256, 640, 104, '#1c1a2c')
    r(0, 256, 640, 5, iron)
    const x =
      100 + clamp((t - 13) * 180, 0, 218) + clamp((t - 16) * 138, 0, 207)
    for (let j = 0; j < 32; j++) {
      const age = (t * 0.34 + j * 0.11) % 1
      disk(
        Math.round((j % 3) * 218 + 104 + age * 58),
        Math.round(254 - age * 48),
        Math.floor(3 + age * 15),
        'rgba(203,217,231,' + 0.13 * (1 - age) + ')',
      )
    }
    for (const [offset, kind] of [
      [-60, 'gun'],
      [0, 'club'],
      [64, 'driver'],
    ])
      person(
        x + offset + (kind === 'driver' ? Math.sin(t * 55) * 2 : 0),
        269,
        kind,
        offset > 0 ? -1 : 1,
        x > 100 && x < 525 && x !== 318 ? 'walk' : '',
      )
  } else {
    c.save()
    if (intro && t < 4.4)
      c.translate(0, Math.round(Math.sin(t * 31) * (t < 4 ? 1 : 3)))
    r(0, 0, 640, 81, ink)
    for (const x of [38, 184, 370, 535, 611]) {
      for (let a = 0; a < 12; a++) {
        let b = (a * Math.PI) / 6 + Math.min(t, 4) * 0.5
        line(
          x + 17 * Math.cos(b),
          34 + 17 * Math.sin(b),
          x + 22 * Math.cos(b),
          34 + 22 * Math.sin(b),
          6,
          wood,
        )
      }
      disk(x, 34, 19, wood)
      disk(x, 34, 16, gold)
      disk(x, 34, 15, ink)
      disk(x, 34, 7, iron)
      disk(x, 34, 3, gold)
    }
    r(0, 165, 640, 125, '#38212b')
    for (let j = 0; j < 16; j++) r(0, 166 + j * 6, 640, 2, '#593136')
    for (let j = 0; j < 6; j++) {
      const x = j * 110
      r(x, 77, 20, 148, ink)
      r(x + 4, 86, 11, 126, wood)
      r(x + 5, 86, 2, 126, gold)
      r(x + 60, 80, 4, 90, ink)
      for (let k = 0; k < 6; k++) r(x + 9, 94 + k * 20, 3, 3, gold)
    }
    for (const y of [39, 58, 163, 212]) {
      r(0, y, 640, 12, ink)
      r(0, y, 640, 8, '#884737')
      r(0, y + 1, 640, 2, gold)
      for (let j = 0; j < 10; j++) r(j * 73, y - 2, 7, 13, iron)
    }
    for (let x of [74, 281, 565]) {
      r(x, 0, 2, 86, ink)
      lamp(x, 81)
    }
    r(350, 75, 142, 158, ink)
    r(357, 82, 128, 150, '#415477')
    disk(408, 111, 21, '#b3d0d8')
    for (let i = 0; i < 9; i++) {
      let y = 136 + ((i * i * 7) % 30)
      r(357 + i * 14, y, 14, 228 - y, '#19213b')
      r(360 + i * 14, y + 6, 5, 8, gold)
    }
    r(357, 188, 127, 42, iron)
    for (let i = 0; i < 3; i++) r(357, 190 + i * 16, 127, 3, ink)
    lamp(464, 123)
    const door = 357 + clamp((intro ? t - 25 : 2) * 97, 0, 120)
    r(door, 81, 128, 147, '#24303d')
    for (let i = 0; i < 8; i++) r(door + 2 + 16 * i, 83, 2, 143, ink)
    for (const y of [84, 173, 220]) {
      r(door, y, 128, 6, iron)
      for (let j = 0; j < 9; j++) r(door + 6 + j * 14, y + 1, 3, 3, gold)
    }
    disk(door + 65, 132, 34, ink)
    seal(door + 65, 132)
    label(lang ? 'ORDGRAD' : 'ОРДГРАД', door + 65, 200)
    r(door + 7, 139, 6, 24, gold)
    r(0, 242, 640, 118, '#271c29')
    for (let j = 0; j < 11; j++) {
      r(0, 243 + j * 11, 640, 9, '#653936')
      r(0, 243 + j * 11, 640, 1, '#ab6343')
      for (let k = 0; k < 5; k++)
        r(((j * 79) % 150) + k * 150, 243 + j * 11, 3, 10, ink)
    }
    r(0, 297, 640, 63, '#100e20aa')
    box(2, 161, 66)
    box(12, 121, 40)
    box(549, 166, 69)
    cart(575)
    cart(52)
    r(117, 211, 213, 12, wood)
    for (let i = 0; i < 6; i++) {
      let first = i === 5 && intro && t >= 28
      person(
        first ? 345 : 132 + i * 29,
        231,
        'civil',
        1,
        first ? 'paper' : 'sit',
        i,
      )
    }
    if (intro && t >= 32 && t < 36) {
      r(361, 88, 87, 67, ink)
      r(364, 91, 81, 61, '#e4bf85')
      for (let j = 0; j < 5; j++) r(369, 101 + 9 * j, 34 - (j % 2) * 8, 3, wood)
      disk(425, 127, 16, '#903337')
      label('Я', 425, 133, 18)
    }
    if (intro && t >= 26) person(445, 247, 'gun', -1, t >= 47 ? 'aim' : 'hide')
    for (const e of w.foes) {
      if (e.aim > 0 && e.gun)
        r(e.x + (e.dir < 0 ? -640 : 0), 206, 640, 1, '#ff6963')
      person(
        e.x,
        250,
        e.gun ? 'gun' : 'club',
        e.aim > 0 ? e.dir : Math.sign(w.p.x - e.x) || 1,
        e.aim > 0 ? 'aim' : e.stun > 0 ? 'low' : 'walk',
      )
      label(
        e.aim > 0 ? '!' : '▪'.repeat(e.hp),
        e.x,
        172,
        15,
        e.aim > 0 ? '#ff5240' : light,
      )
    }
    if (w.immune && w.hp) c.globalAlpha = 0.6
    const standing = !intro || t >= 40
    if (!intro && !end) {
      disk(w.p.x, 256, 4, light)
      r(w.p.x - 12, 254, 25, 2, gold)
    }
    person(
      intro ? 320 + clamp((t - 40) * 22, 0, 70) : w.p.x,
      (standing ? 251 : 231) - Math.sin((w.air / 0.65) * Math.PI) * 64,
      'wolf',
      w.face,
      end || !w.hp
        ? 'fall'
        : !standing
          ? 'sit'
          : w.cool > 0.14
            ? w.move === 1
              ? 'kick'
              : 'hit'
            : w.low
              ? 'low'
              : w.walk
                ? 'walk'
                : '',
    )
    c.globalAlpha = 1
    for (const f of w.fx) {
      if (f.name === 'fall') {
        const u = f.age / f.life
        c.save()
        c.translate(
          Math.round(f.x + u * 32 * f.dir),
          Math.round(f.y - 18 * Math.sin(u * Math.PI)),
        )
        c.rotate(u * 1.55 * f.dir)
        c.globalAlpha = clamp((1 - u) * 3, 0, 1)
        person(0, 0, f.gun ? 'gun' : 'club', -f.dir)
        c.restore()
        continue
      }
      if (f.name === 'lash') {
        const a = Math.sin((f.age / f.life) * Math.PI)
        for (let j = 0; j < 3; j++)
          for (let i = 0; i < 153 * a; i++) {
            let y = f.y + Math.sin(i * 0.13 + j * 2) * 8
            r(
              f.x + w.face * i,
              y,
              3,
              i % 24 === 0 ? 11 : 3,
              ['#92253b', '#fb4932', light][j],
            )
          }
        continue
      }
      if (f.name === 'line') {
        r(f.x + (f.dir < 0 ? -f.len : 0), f.y, f.len, 3, light)
        continue
      }
      const a = spells[f.name],
        i = Math.floor((f.age / f.life) * a.n)
      c.drawImage(
        images['fx-' + f.name],
        (i % a.columns) * a.w,
        Math.floor(i / a.columns) * a.h,
        a.w,
        a.h,
        Math.round(f.x) - a.x,
        f.y - a.y,
        a.w,
        a.h,
      )
    }
    c.restore()
    if (end) {
      r(0, 0, 640, 360, 'rgba(163,13,40,' + Math.max(0, 0.48 - t * 0.22) + ')')
      r(0, 0, 640, 360, 'rgba(0,0,0,' + clamp((t - 1.7) / 2, 0, 1) + ')')
    }
  }
  c.restore()
}
