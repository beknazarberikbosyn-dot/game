import { spells } from './spells.js'
import { clamp } from './world.js'
import { figure, cel, unit, smooth, grip, bend } from './figure.js'

const { round, sin, cos, PI } = Math
const moves = ['punch', 'kick', 'dive', 'upper', 'roots', 'lash']
const passengers = [1, 6, 2, 11, 10, 9]
const reduced =
  typeof matchMedia === 'function' &&
  matchMedia('(prefers-reduced-motion: reduce)')

export function rail(canvas, w, images, lang) {
  const c = canvas.getContext('2d'),
    s = canvas.width / 640,
    t = w.time,
    intro = w.stage === 12,
    end = w.stage === 14
  const outside = intro && t >= 7 && t < 25
  const ink = '#1a141a',
    gold = '#b88242',
    light = '#ffdc8c'
  c.save()
  c.setTransform(s, 0, 0, s, 0, 0)
  c.imageSmoothingEnabled = false
  const shake =
    !reduced.matches && w.counter?.impacted
      ? 1 -
        smooth(
          (w.counter.age - (w.counter.kind === 'slam' ? 0.8 : 0.24)) / 0.29,
        )
      : 0
  const brake = intro && !reduced.matches ? 1 - smooth((t - 4) / 0.45) : 0
  if (shake || brake) {
    const k = shake ? 5 * shake : t < 4 ? 1 : 3 * brake
    c.translate(round(-6 + sin(t * 41) * k), round(-4 + sin(t * 48) * k))
    c.scale(1.022, 1.022)
  }
  if (intro && !reduced.matches) {
    const zoom = 1 + smooth((5 - t) / 1.6) * 0.49 + smooth((t - 28) / 3) * 0.4
    c.translate(320, 180)
    c.scale(zoom, zoom)
    c.translate(
      -320 + 24 * smooth((5 - t) / 1.6) - 62 * smooth((t - 28) / 3),
      -180,
    )
  }
  function r(x, y, a, b, col) {
    c.fillStyle = col
    c.fillRect(round(x), round(y), a, b)
  }
  function glow(x, y, d, a = 0.44) {
    const g = c.createRadialGradient(x, y, 0, x, y, d)
    g.addColorStop(0, 'rgba(255,183,79,' + a + ')')
    g.addColorStop(1, '#fe892000')
    r(x - d, y - d, d * 2, d * 2, g)
  }

  function seal(x, y) {
    c.save()
    c.translate(x, y)
    c.fillStyle = 'rgba(17,14,17,.73)'
    c.beginPath()
    c.arc(0, 0, 13, 0, PI * 2)
    c.fill()
    c.strokeStyle = gold
    c.lineWidth = 1
    c.stroke()
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++)
        r(side * 10, -5 + i * 3, side * (15 - i * 3), 1, gold)
      c.beginPath()
      c.moveTo(0, -12)
      c.lineTo(side * 6, 0)
      c.lineTo(0, 12)
      c.lineTo(side * 3, 0)
      c.fillStyle = gold
      c.fill()
    }
    c.restore()
  }
  function shade(x, y, size = 1) {
    c.fillStyle = '#09081796'
    c.beginPath()
    c.ellipse(round(x), y, 17 * size, 3 * size, 0, 0, PI * 2)
    c.fill()
    c.fillStyle = '#070a1645'
    c.beginPath()
    c.ellipse(round(x - 11), y + 2, 28 * size, 4 * size, -0.09, 0, PI * 2)
    c.fill()
  }
  function person(
    x,
    y,
    id,
    face,
    state = '',
    phase = 0,
    size = 1,
    tilt = 0,
    clock = t,
  ) {
    c.save()
    c.translate(round(x), round(y))
    c.rotate(tilt)
    c.scale(face * size, size)
    figure(c, id, state, clock, phase)
    c.restore()
  }
  if (outside) {
    c.drawImage(images.depot, 0, 0)
    for (let j = 0; j < 3; j++) {
      const left = 71 + 211 * j
      const shift = round(smooth((t - [11, 14, 24][j]) / 0.94) * 54)
      if (shift) {
        r(left, 149, 69, 71, ink)
        if (j === 0)
          c.drawImage(images.terrain, 256, 130, 96, 62, left, 184, 69, 35)
        if (j === 1)
          c.drawImage(images.armor, 448, 224, 224, 224, left, 154, 66, 66)
        c.drawImage(images.depot, left, 149, 69, 71, left - shift, 149, 69, 71)
      }
      seal(left + 34 - shift, 182)
      glow(left + 34, 135, 48, 0.21 + sin(t * 6 + j) * 0.08)
    }
    for (let j = 0; j < 26; j++) {
      const a = (t * 0.36 + j * 0.13) % 1
      c.globalAlpha = 0.13 * (1 - a)
      c.drawImage(
        images.cloud,
        (j % 3) * 210 + a * 55 - 25,
        243 - a * 33,
        74 + a * 50,
        12 + a * 35,
      )
    }
    c.globalAlpha = 1
    const x =
      100 + clamp((t - 13) * 180, 0, 218) + clamp((t - 16) * 138, 0, 207)
    for (const [dx, id, h] of [
      [-75, 17, 1.15],
      [-30, 16, 0.78],
      [8, 15, 0.78],
      [54, 18, 0.78],
    ]) {
      const walking = x > 100 && x < 525 && x !== 318
      shade(x + dx, 276)
      person(
        x + dx + (id === 18 && t > 20 ? sin(t * 44) : 0),
        276,
        id,
        dx > 0 ? -1 : 1,
        walking ? 'walk' : id === 18 && t > 20 ? 'paper' : 'idle',
        x * 0.135 + id,
        h,
      )
    }
    c.restore()
    return
  }
  c.drawImage(images.carriage, 0, 0)
  if (intro) {
    // Real sliding shutter and two speeds of scenery behind the window bars.
    const travel = Math.min(t, 4)
    if (t < 7) {
      for (const left of [63, 161, 268]) {
        c.save()
        c.beginPath()
        c.rect(left, 93, 68, 75)
        c.clip()
        for (let i = 0; i < 9; i++) {
          const x = left + ((i * 33 + travel * 119 + left * 2) % 297) - 25
          r(x, 124 - (i % 3) * 8, 15, 51, '#14223994')
          r(x + 4, 135 - (i % 3) * 8, 3, 4, '#e4a35c99')
        }
        r(left + ((travel * 321 + left) % 286) - 8, 91, 7, 81, '#111620ab')
        r(left + 32, 92, 2, 80, ink)
        r(left, 132, 70, 2, ink)
        c.restore()
      }
    }
    const open = smooth((t - 24.9) / 1.05)
    if (open < 1) {
      // Two panels overlap the jamb instead of shrinking with the opening.
      c.save()
      c.beginPath()
      c.rect(370, 90, 102, 165)
      c.clip()
      const door = 370 + round(open * 102)
      c.drawImage(images.carriage, 473, 90, 58, 165, door, 90, 102, 165)
      c.restore()
    }
    seal(421 + round(open * 90), 131)
  } else seal(511, 131)
  for (const x of [126, 538]) glow(x, 62, 65, 0.18 + sin(t * 6 + x) * 0.042)
  // Sway above the door settles after braking.
  c.save()
  c.translate(355, 6)
  c.rotate(
    intro
      ? sin(t * 3.7) * 0.12 * (1 - smooth((t - 4) / 3))
      : 0.012 * sin(t * 2),
  )
  for (let k = 0; k < 11; k++) {
    r(-1, 4 * k, 3, 6, ink)
    r((k % 2) - 1, 4 * k, 1, 3, gold)
  }
  r(-4, 43, 9, 10, ink)
  r(-2, 45, 5, 6, gold)
  glow(0, 49, 10, 0.6)
  c.restore()
  const ajar = intro ? smooth((t - 24.9) / 1.05) : 1
  if (ajar) {
    const g = c.createLinearGradient(0, 255, 0, 357)
    g.addColorStop(0, 'rgba(133,210,255,' + 0.19 * ajar + ')')
    g.addColorStop(1, '#75d5ff00')
    c.fillStyle = g
    c.beginPath()
    c.moveTo(372, 255)
    c.lineTo(470, 255)
    c.lineTo(423, 360)
    c.lineTo(238, 360)
    c.fill()
  }
  for (let j = 0; j < 56; j++) {
    const y = (j * 47 + t * (5 + (j % 4))) % 271
    const x =
      (j % 2 ? 126 : 538) + sin(t * 0.65 + j) * 41 + cos(j * 41) * y * 0.25
    r(x, y, 1, 1, '#ffe79979')
  }
  for (let i = 0; i < 6; i++) {
    const first = i === 5 && intro && t >= 28 && t < 41
    const crossing = first
      ? smooth((t - 28) / 1.1) * (1 - smooth((t - 39.7) / 1.3))
      : 0
    const x = 118 + i * 32 + crossing * 91
    const y = 246 + 18 * crossing
    shade(x, y, 0.7)
    person(
      x,
      y,
      passengers[i],
      i === 2 && t < 4 ? -1 : 1,
      first ? (crossing < 1 ? 'walk' : t < 33 ? 'paper' : 'surrender') : 'sit',
      x * 0.12,
      [0.88, 0.93, 0.89, 0.94, 0.85, 0.94][i],
      first ? 0 : sin(t * 0.87 + i * 3) * 0.052,
      t + i * 0.71,
    )
  }
  if (intro && t >= 26) {
    const arrive = smooth((t - 26) / 1.3)
    const exit = smooth((t - 43) / 2)
    if (t < 45) {
      const x = 436 + 47 * arrive - 60 * exit
      c.save()
      c.globalAlpha = arrive * (1 - exit)
      shade(x, 260, 1.3)
      person(
        x,
        260,
        17,
        arrive < 1 ? 1 : -1,
        arrive < 1 || exit ? 'walk' : 'idle',
        t * 6,
        1.34 - 0.26 * exit,
      )
      c.restore()
    }
    const approach = smooth((t - 27) / 2) * (1 - smooth((t - 39) / 2))
    const x = 445 - 30 * approach
    shade(x, 270)
    person(
      x,
      270,
      16,
      -1,
      t >= 47
        ? 'aim'
        : t >= 33 && t < 39
          ? 'paper'
          : approach > 0 && approach < 1
            ? 'walk'
            : 'inspect',
      t >= 47 ? smooth((t - 47) / 0.68) : t * 5,
    )
  }
  c.translate(0, 20)
  const counter = w.counter
  for (const e of w.foes) {
    const active = e === counter?.foe
    const face = active
      ? counter.dir
      : e.aim > 0
        ? e.dir
        : Math.sign(w.p.x - e.x) || 1
    let pose =
      e.stun > 0 ? 'stagger' : e.aim > 0 ? 'aim' : e.walking ? 'walk' : 'guard'
    let phase =
      e.aim > 0 ? (e.id === 0 ? 1 : 1 - e.aim / (e.gun ? 1 : 0.6)) : e.stride
    if (e.stun > 0) phase = unit(1 - e.stun / 0.6)
    if (e.officer && e.aim > 0) {
      pose = 'punch'
      phase *= 0.23
    }
    if (e.swing > 0) {
      pose = e.officer ? 'punch' : 'aim'
      phase = e.officer ? 0.24 + 0.76 * (1 - e.swing / 0.3) : 1
    }
    if (active) {
      pose = counter.kind === 'slam' ? 'catch' : 'sweep'
      phase = counter.age / 0.85
    }
    if (e.aim > 0 && e.gun) {
      r(e.x + (face < 0 ? -640 : 0), 206, 640, 1, '#ff696399')
      glow(e.x + face * 38, 206, 12)
    }
    shade(e.x, 251, e.officer ? 1.45 : 1)
    person(
      e.x,
      250,
      e.officer ? 17 : e.gun ? 16 : 15,
      face,
      pose,
      phase,
      e.officer ? 1.47 : 1,
      0,
      t + e.id,
    )
    if (e.aim > 0) {
      c.fillStyle = '#ffcb87'
      c.font = 'bold 15px serif'
      c.fillText('!', e.x - 3, e.officer ? 126 : 167)
    }
  }
  const stand = intro ? smooth((t - 40) / 0.58) : 1
  const x = intro ? 320 + clamp((t - 40.58) * 26, 0, 70) : w.p.x
  const y = 227 + 24 * stand
  shade(x, y)
  c.save()
  c.translate(round(x), y)
  if ((!w.hp && !counter) || end) {
    const side = x < 80 ? 1 : -1
    c.rotate(side * 1.54 * (end ? smooth((t - 0.91) / 1.05) : 1))
    c.scale(w.face, 1)
    figure(c, 14, 'pain', t, 0, { squat: 13, lean: 7 })
  } else if (counter) {
    const a = counter.age,
      dir = counter.dir
    if (counter.kind === 'slam') {
      // The ankle is the pivot during the throw. Release at deck level.
      const release = smooth((a - 0.8) / 0.22),
        rise = w.hp ? smooth((a - 1.02) / 0.38) : 0
      const target = grip(a / 0.85)
      const [, hand] = bend(0, -45, ...target, 12.5, -1)
      const px = counter.foe.x + dir * hand[0] * 1.47
      const swing = smooth((a - 0.27) / 0.53)
      // Keep the skull above the boards as the officer lowers his wrist.
      const height = -hand[1] * 1.47
      const limit = Math.acos(-unit((height - 8) / 62))
      const angle = Math.min(limit, 0.56 + 0.22 * sin(a * 6) + 1.98 * swing)
      c.translate(
        (px - x) * (1 - release),
        -(height * (1 - release) + release * 10) * (1 - rise),
      )
      c.rotate(dir * (angle * (1 - release) + 1.57 * release) * (1 - rise))
      c.scale(-dir, 1)
      if (a < 1.02) figure(c, 14, 'caught', t)
      else
        figure(c, 14, 'hurt', t, 0, {
          squat: 16 * (1 - rise),
          lean: 6 * (1 - rise),
        })
    } else {
      c.rotate(dir * 0.75 * sin(PI * unit((a - 0.21) / 0.52)))
      c.scale(-dir, 1)
      cel(c, images, 14, 'stagger', unit((a - 0.23) / 0.5))
    }
  } else {
    c.translate(0, -round(sin((w.air / 0.65) * PI) * 60))
    c.scale(w.face, 1)
    if (w.immune) c.globalAlpha = 0.74 + 0.23 * sin(t * 39)
    if (intro)
      figure(
        c,
        14,
        t < 4
          ? 'sleep'
          : !stand
            ? 'sit'
            : stand < 1
              ? 'idle'
              : t < 43.27
                ? 'walk'
                : 'talk',
        t,
        t * 6,
        { squat: 13 * (1 - stand), lean: 7 * sin(PI * stand) },
      )
    else if (w.cool) {
      const u = 1 - w.cool / (w.move === 0 ? 0.3 : 0.49)
      const lunge =
        [9, 18, 14, 11, 0, 7][w.move] *
        smooth(u / 0.23) *
        (1 - smooth((u - 0.34) / 0.58))
      c.translate(round(lunge), 0)
      cel(c, images, 14, moves[w.move], u)
    } else if (w.recoil) cel(c, images, 14, 'stagger', 1 - w.recoil / 0.26)
    else if (w.air)
      cel(c, images, 14, w.air > 0.33 ? 'jump' : 'fall', 1 - w.air / 0.65)
    else if (w.low) cel(c, images, 14, 'duck', 0.45)
    else if (w.walk) cel(c, images, 14, 'run', (w.stride / (2 * PI)) % 1)
    else figure(c, 14, 'guard', t)
    if (w.vine) {
      glow(10, -47, 15)
      r(10, -48, 4, 3, '#ff7755')
    }
  }
  c.restore()
  for (const f of w.fx) {
    const u = f.age / f.life
    if (f.name === 'fall') {
      c.save()
      c.globalAlpha = unit((1 - u) * 3)
      person(
        f.x + u * 32 * f.dir,
        f.y - 18 * sin(u * PI),
        f.officer ? 17 : f.gun ? 16 : 15,
        -f.dir,
        'hurt',
        0,
        f.officer ? 1.47 : 1,
        u * 1.55 * f.dir,
      )
      c.restore()
    } else if (f.name === 'gust') {
      c.save()
      c.translate(f.x, f.y - (f.move === 2 ? 29 : 0))
      c.scale(f.dir, 1)
      c.rotate(f.move === 3 ? -1 : f.move === 2 ? 0.72 : 0)
      for (let j = 0; j < 3; j++) {
        c.fillStyle = 'rgba(221,246,240,' + (1 - u) * 0.72 + ')'
        const dx = 18 + u * 48 + j * 3,
          dy = (j - 1) * 8
        c.beginPath()
        c.moveTo(dx - 24, dy + 8)
        c.quadraticCurveTo(dx + 13, dy - 14, dx + 28, dy + 2)
        c.quadraticCurveTo(dx + 11, dy - 10, dx - 24, dy + 8)
        c.fill()
      }
      c.restore()
    } else if (f.name === 'lash') {
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 153 * sin(u * PI); i++)
          r(
            f.x + f.dir * i,
            f.y + sin(i * 0.13 + j * 2) * 8,
            3,
            i % 24 === 0 ? 11 : 3,
            ['#92253b', '#fb4932', light][j],
          )
    } else if (f.name === 'line')
      r(f.x + (f.dir < 0 ? -f.len : 0), f.y, f.len, 2, light)
    else {
      const a = spells[f.name],
        i = Math.floor(u * a.n)
      c.drawImage(
        images['fx-' + f.name],
        (i % a.columns) * a.w,
        Math.floor(i / a.columns) * a.h,
        a.w,
        a.h,
        round(f.x) - a.x,
        f.y - a.y,
        a.w,
        a.h,
      )
    }
  }
  if (end) {
    r(0, -20, 640, 360, 'rgba(163,13,40,' + Math.max(0, 0.48 - t * 0.22) + ')')
    r(0, -20, 640, 360, 'rgba(0,0,0,' + unit((t - 1.7) / 2) + ')')
  }
  c.restore()
}
