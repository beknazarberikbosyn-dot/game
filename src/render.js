import { cover, clamp, floor } from './world.js'

const names =
  'sky hills woods house room ruin props tiles tree bird people flock fire boat giant ship'.split(
    ' ',
  )
const images = {}
export async function loadArt() {
  await Promise.all(
    names.map(async (name) => {
      const img = new Image()
      img.src = window.gameImages?.[name] ?? 'assets/' + name + '.png'
      await img.decode()
      images[name] = img
    }),
  )
}
const { sin, cos, round, abs } = Math
const clips = [
  [6, 4],
  [8, 10],
  [8, 14],
  [2, 24],
  [2, 8],
  [2, 8],
  [3, 20],
  [2, 10],
  [4, 8],
  [3, 12],
  [6, 8],
  [6, 8],
  [4, 4],
  [6, 10],
]
export function pose(w) {
  const p = w.p,
    t = w.elapsed
  if (w.cut === 'end' || (w.cut === 'crush' && t > 1.5))
    return [10, Math.min(5, Math.floor(t * 8))]
  if (w.cut === 'river' && t > 2) return [11, Math.floor(t * 8) % 6]
  if (w.cut === 'caught')
    return t < 0.25
      ? [9, Math.floor(t * 12)]
      : [10, Math.min(5, Math.floor((t - 0.25) * 8))]
  if (w.line >= 0 || w.note) return [8, 2]
  if (!p.ground && p.air < 1 / 12 && p.vy < 0)
    return [3, Math.floor(p.air * 24)]
  if (p.land > 0) return [6, Math.min(2, Math.floor((0.15 - p.land) * 20))]
  const row = !p.ground
    ? p.vy < 0
      ? 4
      : 5
    : p.crouch
      ? w.ai.hidden
        ? 12
        : 7
      : abs(p.vx) > 120
        ? 2
        : abs(p.vx) > 3
          ? 1
          : 0
  const [frames, hz] = clips[row]
  return [row, row === 7 ? 1 : Math.floor(w.time * hz) % frames]
}

export function renderer(canvas) {
  const c = canvas.getContext('2d', { alpha: false })
  function rect(x, y, a, b, col) {
    c.fillStyle = col
    c.fillRect(round(x), round(y), a, b)
  }
  function sprite(name, x, y, width, height) {
    const img = images[name]
    c.drawImage(
      img,
      round(x),
      round(y),
      width ?? img.width,
      height ?? img.height,
    )
  }
  function cel(name, x, y, a, b, col, row = 0) {
    c.drawImage(images[name], a * col, b * row, a, b, round(x), round(y), a, b)
  }
  function path(points, col, thick) {
    c.beginPath()
    for (const [x, y] of points) c.lineTo(round(x), round(y))
    if (thick) {
      c.strokeStyle = col
      c.lineWidth = thick
      c.stroke()
    } else {
      c.fillStyle = col
      c.fill()
    }
  }
  function glow(x, y, r, col) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, col)
    g.addColorStop(1, 'transparent')
    c.fillStyle = g
    c.fillRect(x - r, y - r, r * 2, r * 2)
  }
  return function draw(w) {
    const { p, stage: s, cut, time: t, elapsed: u, ai } = w
    const ash = s >= 7 || (cut === 'crush' && u >= 1.5)
    const gloom = ash
      ? 1
      : s === 6
        ? 1
        : cut === 'arrival'
          ? Math.min(1, u / 5)
          : 0
    const cam = round(w.cam),
      frame = Math.floor(t * 10) % 4
    const hit =
      cut === 'crush'
        ? u - 1.5
        : cut === 'mages'
          ? u - 3
          : cut === 'arrival'
            ? u - 5
            : -1
    const shake =
      hit >= 0 &&
      hit < 0.48 &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    const zoom = shake
      ? 1.04
      : cut === 'end'
        ? 1 + 0.09 * clamp(u / 8, 0, 1)
        : 1
    c.setTransform(canvas.width / 640, 0, 0, canvas.height / 360, 0, 0)
    c.imageSmoothingEnabled = false
    c.save()
    c.translate(
      round(320 * (1 - zoom)) + (shake ? round(sin(t * 86) * 8) : 0),
      round(180 * (1 - zoom)) + (shake ? round(cos(t * 96) * 6) : 0),
    )
    c.scale(zoom, zoom)
    function npc(row, x, f = Math.floor(t * 2) % 2, y = 288) {
      cel('people', x - 24, y - 64, 48, 64, f, row)
    }
    function parts(x, kind, y = 288) {
      cel('props', x - 32, y - 64, 64, 64, kind)
    }
    function flames(x, y) {
      cel('fire', x - 16, y - 48, 32, 48, Math.floor(t * 9 + x) % 4)
      glow(x, y - 24, 57, '#ff631480')
      for (let j = 0; j < 9; j++) {
        let a = (t * 32 + j * 17) % 118
        rect(
          x + sin(x + j + t) * 9 + a * 0.22,
          y - 31 - a,
          2,
          2,
          j % 3 ? '#fd962c' : '#ffeb88',
        )
      }
    }
    if (s === 11) {
      rect(0, 0, 640, 360, '#08060e')
      c.restore()
      return
    }
    if (w.room) {
      sprite('room', 0, 0)
      glow(130, 169, 136, '#ffe78562')
      glow(275, 230, 100, '#ffaf4155')
      c.save()
      c.translate(475, 223)
      c.rotate(-Math.PI / 2)
      npc(1, 0, w.note ? 3 : 0, 0)
      c.restore()
      // Tuck the sleeping figure behind the blanket.
      c.drawImage(images.room, 438, 225, 60, 31, 438, 225, 60, 31)
      npc(0, 348, w.line >= 0 ? 2 : undefined)
    } else {
      sprite('sky', 0, 0)
      for (let i = 0; i < 4; i++) {
        const x = ((i * 186 + t * 5) % 790) - 110
        rect(x, 45 + i * 13, 60, 2, '#fffad7aa')
        rect(x + 19, 43 + i * 13, 28, 2, '#fffad7aa')
      }
      for (const [name, speed] of [
        ['hills', 0.15],
        ['woods', 0.38],
      ]) {
        let off = round(cam * speed) % 640
        sprite(name, -off, 0)
        sprite(name, 640 - off, 0)
      }
      if (gloom) {
        c.globalAlpha = gloom
        rect(0, 0, 640, 360, ash ? '#8e1924de' : '#292538bf')
        for (let i = 0; i < 38; i++) {
          const x = ((i * 97 + t * 11) % 880) - 100
          rect(x, Math.floor((i * 13) % 110), 136, 12, '#251d3040')
        }
        if (cut === 'arrival' || s === 6) {
          for (let i = 0; i < 3; i++) {
            const x =
              448 - i * 237 + (cut === 'arrival' ? Math.max(0, 4 - u) * 103 : 0)
            const y = 6 + i * 10
            sprite('ship', x, y)
            const drop =
              cut === 'arrival' ? clamp((u - 2.8 - i * 0.36) / 2.5, 0, 1) : 1
            if (drop) {
              c.save()
              c.beginPath()
              c.rect(x, y + 64, 224, 208)
              c.clip()
              sprite('giant', x + 50, y + 64 - 188 * (1 - drop), 118, 188)
              c.restore()
              for (const a of [-1, 1])
                path(
                  [
                    [x + 110 + a * 44, y + 62],
                    [x + 110 + a * 44 * (1 - drop), y + 62 + drop * 25],
                  ],
                  '#14151c',
                  6,
                )
            }
          }
        } else {
          for (let j = 0; j < 3; j++) {
            const x = round(((j * 406 + t * 9 - cam * 0.2 + 1218) % 1218) - 140)
            const stride = sin(t * 2 + j)
            c.globalAlpha = 0.52
            for (let leg = 0; leg < 2; leg++) {
              const phase = stride * (leg ? 1 : -1)
              c.drawImage(
                images.giant,
                leg * 80,
                134,
                80,
                122,
                x + leg * 55 + round(phase * 12),
                151 - round(Math.max(0, phase) * 11),
                55,
                84,
              )
            }
            c.drawImage(
              images.giant,
              0,
              0,
              160,
              134,
              x,
              61 + round(abs(stride) * 3),
              110,
              93,
            )
            c.globalAlpha = 1
          }
        }
        c.globalAlpha = 1
      }
      if (!ash) {
        if (s < 6)
          for (let i = 0; i < 5; i++)
            cel(
              'bird',
              ((i * 126 + t * (gloom ? 80 : 16)) % 750) - 50,
              104 + sin(t + i) * 14 - gloom * 60,
              32,
              24,
              (frame + i) % 4,
            )
        for (let i = 0; i < 5; i++)
          sprite('house', i * 233 + 405 - round(cam * 0.56), 202, 72, 54)
      }
      c.translate(-cam, 0)
      for (const x of [
        12, 195, 389, 651, 735, 1010, 1128, 1490, 1940, 2150, 2695,
      ]) {
        if (abs(x - cam - 320) > 440) continue
        if (!ash) {
          const h = 152 + (x % 48)
          sprite(
            'tree',
            x - h * 0.42 + sin(t + x) * 1.4,
            288 - h,
            round(h * 0.84),
            h,
          )
        }
      }
      const buildings = ash
        ? [80, 330, 550, 860, 1270, 1630, 1870, 2140, 2680]
        : [820, 1030, 1280]
      for (const x of buildings) {
        if (abs(x - cam - 320) > 450) continue
        sprite(ash ? 'ruin' : 'house', x - 96, 144)
        if (ash) {
          flames(x - 45, 262)
          flames(x + 63, 275)
        }
      }
      if (!ash) {
        parts(645, 1)
        for (let x = 538; x < 1490; x += 64) parts(x, 2)
        for (let x = 18; x < 1600; x += 109)
          if (x < 610 || x > 670) parts(x + sin(x + t * 2) * 2, 3)
      } else for (const x of cover) parts(x, 0)
      if (gloom) rect(cam, 94, 640, 194, 'rgba(49,22,43,' + gloom * 0.28 + ')')
      if (s === 7 || cut === 'mages') {
        const a = ai.eye || 410,
          b = ai.target || 410
        sprite('giant', a - 80, 32 + sin(t * 3) * 2)
        const head = round((b - a) * 0.035)
        c.drawImage(images.giant, 50, 0, 60, 35, a - 30 + head, 32, 60, 35)
        if (cut === 'mages' && u >= 2.5 && u < 3.6) {
          const lift = Math.min(1, (u - 2.5) * 2)
          c.drawImage(
            images.giant,
            79,
            135,
            57,
            121,
            a - 1 + lift * 202,
            167 - 70 * sin(lift * Math.PI),
            57,
            121,
          )
        }
        if (cut !== 'mages') {
          const color =
            ai.state === 'alarm'
              ? '#ff1e23a0'
              : 'rgba(255,125,65,' + (0.23 + ai.heat * 0.28) + ')'
          path(
            [
              [a - 5, 54],
              [a + 5, 54],
              [b + 103, 288],
              [b - 103, 288],
            ],
            color,
          )
          glow(
            a + (b - a) * 0.065,
            54,
            34 + ai.heat * 16 * sin(t * 20),
            '#ff3216',
          )
        } else if (u < 3) {
          for (let j = 0; j < 3; j++) {
            const x = 1580 + j * 35
            npc(4, x, 2)
            let pts = []
            for (let i = 0; i < Math.min(49, u * 21); i++) {
              const px = x - i * 4 + sin(i * 0.45 + j) * 10,
                py = 288 - i * 3
              pts.push([px, py])
              if (i % 5 === 0) {
                path(
                  [
                    [px, py],
                    [px - 7, py - 15],
                    [px + 3, py - 28],
                  ],
                  '#87fd80',
                  2,
                )
                glow(px, py, 18, '#64ff9f')
              }
            }
            path(pts, '#bfff8c', 3)
          }
        }
      }
      const river = ash ? 2272 : 1552
      const bank = ash ? 2464 : 2000
      for (let x = Math.floor(cam / 16) * 16; x < cam + 656; x += 16) {
        if (x >= river && x < bank) {
          if (s < 10 && !(cut === 'river' && u > 2))
            cel('tiles', x, 288, 16, 16, 3, +ash)
          continue
        }
        for (let y = floor; y < 360; y += 16)
          cel('tiles', x, y, 16, 16, +(y > floor), +ash)
        if (!ash) {
          const h = sin(x * 6) * 3 + 5
          path(
            [
              [x, 288],
              [x + sin(t * 3 + x) * 3, 288 - h],
            ],
            '#93b634',
            2,
          )
          if (x % 48 === 0) rect(x, 287 - h, 3, 3, '#fff4b2')
        }
      }
      for (const [a, y, b] of w.walls)
        for (let x = a; x < a + b; x += 16)
          for (let j = y; j < 288; j += 16) cel('tiles', x, j, 16, 16, 2, +ash)
      if (s === 0)
        cel('bird', 207 + sin(t) * 5, 225 + sin(t * 3) * 5, 32, 24, frame)
      if (s <= 1) npc(2, 852, w.line >= 0 && s === 1 ? 2 : undefined)
      if (s === 7) npc(3, 860, 3)
      if (s === 8) {
        npc(2, 1896, 3)
        path(
          [
            [1840, 225],
            [1930, 287],
          ],
          '#41262b',
          11,
        )
        npc(3, 1950, w.line === 3 ? 1 : 3)
      }
      if (s === 9) {
        sprite('boat', 2420 + (cut ? u * 88 : 0), 260 + sin(t * 2) * 2)
        if (!cut || u < 3)
          npc(
            3,
            w.girl,
            abs(p.vx) > 4 ? frame % 3 : 0,
            288 + Math.max(0, u - 2) * 62,
          )
      }
      c.translate(cam, 0)
    }
    const [row, col] = pose(w)
    const actorX =
      w.line >= 0 && [1, 3, 8].includes(s)
        ? Math.min(p.x, { 1: 819, 3: 315, 8: 1850 }[s])
        : p.x
    const dive =
      cut === 'river'
        ? clamp(Math.min(u - 2, 6 - u), 0, 1) * 45 +
          clamp((u - 2) * 3, 0, 1) * 19
        : 0
    const swimX = cut === 'river' ? clamp((u - 5) / 2, 0, 1) * (2490 - p.x) : 0
    c.save()
    c.translate(round(actorX - cam + swimX), round(p.y + dive))
    c.scale(p.face, 1)
    if (ash) c.filter = 'saturate(.58)'
    cel('flock', -24, -48, 48, 48, col, row)
    c.restore()
    const stone = cover.find((x) => abs(x - p.x) < 29)
    if (ai.hidden && p.crouch && stone !== undefined) parts(stone - cam, 0)
    if (!w.room) {
      const start = (ash ? 2272 : 1552) - cam
      const width = ash ? 192 : 400
      if (start < 640 && start + width > 0) {
        rect(start, 300, width, 60, ash ? '#18354fde' : '#2788aa')
        for (let i = 0; i < 92; i++) {
          const x = (i * 51 + t * 31) % (width - 19)
          rect(
            start + x,
            301 + ((i * 13) % 60),
            5 + (i % 13),
            2,
            ash ? '#bf777399' : '#acf1df',
          )
        }
      }
    }
    if (cut === 'river') {
      if (u > 2 && u < 5.8) {
        for (let i = 0; i < 12; i++)
          rect(
            p.x - cam + sin(t * 5 + i) * 11,
            338 - ((u * 30 + i * 7) % 34),
            2,
            2,
            '#c7d4bc',
          )
      }
      const x = round(840 - u * 110)
      sprite('giant', x - 80, 32)
      path(
        [
          [x, 56],
          [x - 152, 303],
          [x + 32, 303],
        ],
        '#fa592b68',
      )
    }
    if (cut === 'crush' && u < 2) {
      const y = round(Math.min(0, (u - 1.5) * 260))
      c.drawImage(images.giant, 29, 184, 52, 72, 156, y - 83, 280, 375)
    }
    if (s === 2 || s === 5) {
      // What Flock carries is derived from the current errand.
      const x = round(p.x - cam) + p.face * 12,
        y = round(p.y) - 16
      if (s === 2) {
        rect(x - 1, y - 4, 3, 3, '#663324')
        rect(x - 3, y - 1, 7, 9, '#52332a')
        rect(x - 2, y, 5, 6, '#91cd9f')
        rect(x - 1, y, 1, 4, '#fffbd0')
      } else {
        path(
          [
            [x - 4, y + 4],
            [x, y],
            [x + 5, y + 4],
          ],
          '#42352c',
          2,
        )
        rect(x - 5, y + 4, 11, 9, '#834730')
        for (const v of [4, 10]) rect(x - 5, y + v, 11, 2, '#d2a564')
      }
    }
    if (hit >= 0 && hit < 1) {
      for (let i = 0; i < 62; i++)
        rect(
          310 + sin(i * 9) * hit * 300,
          260 - hit * 580 * (0.4 + 0.6 * cos(i)) + hit * hit * 690,
          4 + (i % 10),
          5,
          '#48282b',
        )
      rect(0, 0, 640, 360, 'rgba(255,226,147,' + Math.max(0, 1 - hit * 4) + ')')
    }
    if (!ash && !w.room)
      for (let i = 0; i < 26; i++) {
        const x = (i * 73 + t * 10) % 640,
          y = 175 + sin(i * 23 + t) * 92
        rect(x, y, 2, 2, '#ffe488')
        if (i % 8 === 0) rect(x + 3, y + sin(t * 15) * 2, 3, 2, '#fff1c2')
      }
    c.restore()
    const fade = Math.max(
      w.fade / 0.36,
      cut === 'crush' && u > 1.65 ? Math.min(1, (u - 1.65) * 3, 6 - u) : 0,
      cut === 'end' ? (u - 6) / 2 : 0,
      cut === 'caught' ? u : 0,
    )
    if (fade > 0) rect(0, 0, 640, 360, 'rgba(8,6,14,' + clamp(fade, 0, 1) + ')')
  }
}
