import { platform } from './station.js'
import { horizon } from './horizon.js'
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
    const travel = smooth((t - 11.9) / 3) + smooth((t - 16.1) / 3.5)
    const cam = round(-1000 + travel * 550)
    platform(c, images, cam, t, true, { r, seal, glow }, lang)
    const x = 320
    for (const [dx, id, h] of [
      [-94, 17, 1.46],
      [-30, 16, 1],
      [8, 15, 1],
      [54, 18, 1],
    ]) {
      const walking = travel % 1 !== 0
      shade(x + dx, 276)
      person(
        x + dx + (id === 18 && t > 20 ? sin(t * 44) : 0),
        276,
        id,
        dx > 0 ? -1 : 1,
        walking ? 'walk' : id === 18 && t > 20 ? 'paper' : 'idle',
        travel * 41 + id,
        h,
      )
    }
    c.restore()
    return
  }
  const cam = w.inside ? 0 : round(clamp(w.p.x - 320, -80, 472))
  if (!w.inside) {
    platform(c, images, cam, t, false, { r, seal, glow }, lang)
    c.translate(-cam, 0)
  } else {
    c.drawImage(images.carriage, 0, 0)
    // Animated skyline is behind the glass and the moving shutter.
    c.save()
    c.beginPath()
    const frames = [
      [61, 69],
      [163, 77],
      [268, 73],
      [560, 51],
    ]
    for (const [x, width] of frames) {
      c.moveTo(x, 169)
      c.lineTo(x, 99)
      c.ellipse(x + width / 2, 99, width / 2, 26, 0, Math.PI, 2 * Math.PI)
      c.lineTo(x + width, 169)
      c.closePath()
    }
    c.rect(372, 94, 96, 130)
    c.clip()
    c.save()
    c.translate(0, 66)
    horizon(c, 2, t, intro ? Math.min(t, 4) * 192 : 768)
    c.restore()
    for (const [x, width] of frames) {
      for (const side of [1, 2]) r(x + (width * side) / 3, 70, 2, 100, ink)
      for (const y of [98, 134]) r(x, y, width, 2, ink)
      r(x, 70, width, 101, '#52879c31')
    }
    r(372, 195, 96, 3, ink)
    for (let x = 375; x < 468; x += 10) r(x, 197, 2, 28, ink)
    c.restore()
    if (intro) {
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
        first
          ? crossing < 1
            ? 'walk'
            : t < 33
              ? 'paper'
              : 'surrender'
          : 'sit',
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
        const x = 337 + 146 * arrive - 150 * exit
        c.save()
        c.beginPath()
        c.rect(372, 90, 200, 199)
        c.clip()
        c.translate(0, -27 * (1 - arrive + exit))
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
      const stepIn = smooth((t - 26.2) / 1.12)
      c.save()
      c.beginPath()
      c.rect(372, 93, 200, 200)
      c.clip()
      c.translate(0, -36 * (1 - stepIn))
      const x = 341 + 104 * stepIn - 30 * approach
      shade(x, 270)
      person(
        x,
        270,
        16,
        -1,
        stepIn < 1
          ? 'walk'
          : t >= 47
            ? 'aim'
            : t >= 33 && t < 39
              ? 'paper'
              : approach > 0 && approach < 1
                ? 'walk'
                : 'inspect',
        t >= 47 ? smooth((t - 47) / 0.68) : t * 5,
      )
      c.restore()
    }
  }
  c.translate(0, 20)
  function fallen(f, u) {
    const size = f.officer ? 1.47 : 1
    const slide = smooth(u)
    const dir = f.x > w.edge - 68 ? -1 : f.x < 68 ? 1 : f.dir
    const place = clamp(
      f.x + dir * (11 + (f.slot % 3) * 38),
      dir < 0 ? 79 : 14,
      w.edge - (dir > 0 ? 78 : 12),
    )
    const pos = f.x + (place - f.x) * slide
    const y =
      f.y + (clamp(f.y + ((f.slot * 29) % 81) - 18, 235, 307) - f.y) * slide
    shade(pos + 28 * dir, y, size * 2)
    if (u > 0.42 && !f.officer) {
      // The weapon releases at the shoulder and settles beside the hand.
      const a = unit((u - 0.42) / 0.58)
      c.save()
      c.translate(pos + 39 * dir, y + 6 - 26 * (1 - a))
      c.rotate((1 - a) * PI * 1.25 + sin(f.slot) * 0.18)
      r(0, 0, f.gun ? 14 : 24, 4, ink)
      r(1, 1, f.gun ? 12 : 20, 1, f.gun ? '#a38164' : '#764436')
      if (f.gun) r(0, 0, 4, 8, ink)
      c.restore()
    }
    person(
      pos,
      y - 18 * sin(u * PI) - 9 * size * u,
      f.officer ? 17 : f.gun ? 16 : 15,
      -dir,
      u > 0.42 ? 'fallen' : 'hurt',
      f.slot % 2,
      size,
      slide * (1.56 + sin(f.slot) * 0.08) * dir,
      0,
    )
  }
  for (const f of w.bodies) if (f.inside === w.inside) fallen(f, 1)
  for (const f of w.fx) if (f.name === 'fall') fallen(f, f.age / f.life)
  const counter = w.counter
  function drawFoe(e) {
    if (e.entry > 0.56) return
    c.save()
    const step = smooth(e.entry / 0.56)
    if (e.entry) {
      c.beginPath()
      if (e.x < 700) c.rect(372, 67, 97, 215)
      else c.rect(0, 54, 930, 245)
      c.clip()
    }
    c.translate(
      e.x < 700 ? -91 * step : 77 * step,
      (e === counter?.foe ? w.p.z : e.z) -
        (e.entry && e.x < 700 ? e.entry * 45 : 0),
    )
    const active = e === counter?.foe
    const face = e.entry
      ? e.x < 700
        ? 1
        : -1
      : active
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
    if (e.entry) {
      pose = 'walk'
      phase = e.stride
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
    c.restore()
  }
  for (const e of w.foes) if (e.z <= w.p.z || e === counter?.foe) drawFoe(e)
  const stand = intro ? smooth((t - 40) / 0.58) : 1
  const x = intro ? 320 + clamp((t - 40.58) * 26, 0, 70) : w.p.x
  const y =
    227 +
    24 * stand +
    w.p.z -
    (w.crossing ? 12 * sin((PI * w.crossing) / 0.84) : 0)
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
    else if (w.walk && w.depth)
      figure(c, 14, 'run', t, w.stride, { rear: w.depth < 0, vertical: true })
    else if (w.walk) cel(c, images, 14, 'run', (w.stride / (2 * PI)) % 1)
    else figure(c, 14, 'guard', t)
    if (w.vine) {
      glow(10, -47, 15)
      r(10, -48, 4, 3, '#ff7755')
    }
  }
  c.restore()
  for (const e of w.foes) if (e.z > w.p.z && e !== counter?.foe) drawFoe(e)
  for (const f of w.fx) {
    if (f.name === 'fall') continue
    const u = f.age / f.life
    if (f.name === 'gust') {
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
  c.translate(cam, 0)
  if (w.crossing)
    r(
      0,
      -20,
      640,
      360,
      'rgba(10,10,22,' + sin((PI * w.crossing) / 0.84) ** 3 + ')',
    )
  if (end) {
    r(0, -20, 640, 360, 'rgba(163,13,40,' + Math.max(0, 0.48 - t * 0.22) + ')')
    r(0, -20, 640, 360, 'rgba(0,0,0,' + unit((t - 1.7) / 2) + ')')
  }
  c.restore()
}
