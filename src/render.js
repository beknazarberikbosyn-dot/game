import { frame as compose } from './camera.js'

import { markers } from './story.js'
import { atmosphere } from './weather.js'
import { crowds } from './residents.js'
import { architecture } from './settlement.js'
import { machinePainter, ease } from './machines.js'
import { drawActor } from './animation.js'
import { cover, clamp } from './world.js'

const names =
  'engine freighter street hearth towers leaves earth cloud profiles sky hills woods room ruin props tiles tree bird fire boat'.split(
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
const { sin, round, abs } = Math
function painter(canvas) {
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
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const lights = new Map()
  function glow(x, y, r, col) {
    if (!lights.has(col)) {
      const stamp = document.createElement('canvas')
      stamp.width = stamp.height = 96
      const pen = stamp.getContext('2d')
      const g = pen.createRadialGradient(48, 48, 0, 48, 48, 48)
      g.addColorStop(0, col)
      g.addColorStop(1, col.slice(0, 7) + '00')
      pen.fillStyle = g
      pen.fillRect(0, 0, 96, 96)
      lights.set(col, stamp)
    }
    c.drawImage(lights.get(col), round(x - r), round(y - r), r * 2, r * 2)
  }
  const fx = atmosphere({ c, images, rect, path, sprite, glow })
  const { iron, ship } = machinePainter(c, images, glow)
  function parts(x, kind, y = 288) {
    cel('props', x - 32, y - 64, 64, 64, kind)
  }
  function flames(x, y, t) {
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
  const town = architecture({
    c,
    images,
    rect,
    sprite,
    cel,
    path,
    glow,
    flames,
    parts,
  })
  function scenery(w, cam, ash, gloom) {
    c.save()
    c.imageSmoothingEnabled = false
    if (gloom < 1) sprite('sky', 0, 0)
    fx.air(w, ash, gloom)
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
      rect(0, 0, 640, 288, fx.haze[+ash])
      c.save()
      c.translate(-cam, 0)
      if (!ash) {
        c.globalAlpha = gloom * ease((w.invasion - 2) / 1.5)
        for (const a of w.fleet.ships)
          if (abs(a.x - cam - 320) < 550 || abs(a.cargo.x - cam - 320) < 430)
            ship(a)
      } else {
        c.globalAlpha = 0.5
        for (const g of w.fleet.march) if (abs(g.x - cam - 320) < 450) iron(g)
      }
      c.restore()
      c.globalAlpha = 1
    }
    town.back(w, ash)
    c.translate(-cam, 0)
    town.houses(w, ash)
    if (!ash) fx.birds(w)
    if (ash) for (const x of cover) parts(x, 0)
    if (gloom) rect(cam, 0, 640, 288, 'rgba(49,22,43,' + gloom * 0.28 + ')')
    c.restore()
  }
  return {
    c,
    rect,
    sprite,
    cel,
    path,
    glow,
    parts,
    flames,
    town,
    fx,
    iron,
    reduce,
    scenery,
  }
}

export function renderer(canvas) {
  const layer = document.createElement('canvas')
  layer.width = 640
  layer.height = 360
  const background = painter(layer)
  let lastWorld, lastCam, lastTime, lastStage
  const {
    c,
    rect,
    sprite,
    cel,
    path,
    glow,
    parts,
    flames,
    town,
    fx,
    iron,
    reduce,
  } = painter(canvas)
  return function draw(w) {
    const { p, stage: s, cut, time: t, elapsed: u, ai } = w
    const ash = s >= 7 || (cut === 'crush' && u >= w.impactTime)
    const gloom = ash
      ? 1
      : s === 6
        ? 1
        : cut === 'arrival'
          ? Math.min(1, u / 6)
          : 0
    const cam = round(w.cam),
      frame = Math.floor(t * 10) % 4
    const hit = markers[cut] ? u - markers[cut] : -1
    c.setTransform(canvas.width / 640, 0, 0, canvas.height / 360, 0, 0)
    c.imageSmoothingEnabled = false
    c.save()
    compose(c, w, hit, reduce.matches)
    const story = (name) => drawActor(c, images, w.people.cast[name])
    if (s === 11) {
      rect(0, 0, 640, 360, '#08060e')
      c.restore()
      return
    }
    if (w.inside) {
      sprite('room', 0, 0)
      sprite('hearth', 0, 0)
      flames(75, 271, t)
      glow(130, 169, 136, '#ffe78562')
      glow(275, 230, 100, '#ffaf4155')
      story('grandfather')
      c.drawImage(images.room, 438, 225, 60, 15, 438, 225, 60, 15)
      story('mother')
      if (s === 6) {
        rect(0, 0, 640, 360, u < 7 ? '#53151b77' : '#241427ae')
        if (u >= 7) {
          sprite('ruin', 40, 144)
          sprite('ruin', 380, 144)
          path(
            [
              [205, 48],
              [450, 287],
            ],
            '#211928',
            16,
          )
          path(
            [
              [205, 48],
              [450, 287],
            ],
            '#582c30',
            9,
          )
          path(
            [
              [440, 147],
              [597, 288],
            ],
            '#45242b',
            19,
          )
          for (let i = 0; i < 42; i++)
            rect(58 + i * 12, 268 + sin(i) * 12, 5 + (i % 13), 7, '#381d27')
          glow(440, 200, 120, '#ff674557')
        }
      }
    } else {
      // Cache the pixel landscape at its native resolution. Repaint on
      // every camera move, scene change or cinematic frame.
      if (
        w !== lastWorld ||
        cam !== lastCam ||
        cut ||
        t - lastTime >= 1 / 24 ||
        s !== lastStage
      ) {
        background.scenery(w, cam, ash, gloom)
        lastWorld = w
        lastCam = cam
        lastTime = t
        lastStage = s
      }
      c.drawImage(layer, 0, 0)
      c.translate(-cam, 0)
      if (s >= 7 && s < 10) {
        for (const g of w.fleet.guards) {
          if (abs(g.x - cam - 320) < 600)
            iron(g, s === 7 && cut !== 'mages', g.sensor.state === 'alarm')
        }
        if (cut === 'mages' && u > 2.7 && u < w.breakTime) {
          for (let j = 0; j < 3; j++) {
            const x = 1570 + j * 42

            let pts = []
            for (let i = 0; i < Math.min(49, (u - 2.7) * 20); i++) {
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
      if (s >= 9) iron(w.fleet.ford, cut === 'river')
      town.ground(w, ash)
      fx.shadows(w)
      crowds({ c, images, rect, path, glow }, w, ash)
      if (s === 0) {
        const a = cut === 'letter' ? ease(u / 3.5) : w.line >= 0 ? 1 : 0
        const x = 284 + sin(t) * 8
        const bx = x + (p.x + 30 - x) * a,
          by = (148 + sin(t * 3) * 4) * (1 - a) + (p.y - 17) * a
        c.save()
        c.translate(round(bx), round(by))
        c.scale(-0.56 - a * 0.36, 0.56 + a * 0.36)
        cel('bird', -16, -10, 32, 24, a === 1 ? 1 : frame)
        if (w.line < 0 && u < 3.6) {
          rect(5, 3, 11, 7, '#fff1c1')
          rect(9, 5, 3, 3, '#a03632')
        }
        c.restore()
      }

      if (w.departure && s === 1) {
        const elapsed = t - w.departure.time
        if (elapsed < 3)
          cel(
            'bird',
            w.departure.x - 16 + elapsed * 116,
            w.departure.y - 10 - elapsed * 114 + sin(elapsed * 12) * 6,
            32,
            24,
            frame,
          )
      }
      if (
        (s === 7 || (s === 8 && w.people.cast.child.rescued)) &&
        w.people.cast.child.active
      )
        story('child')
      if (s === 8 || s === 9) {
        story('apothecary')
        path(
          [
            [1840, 225],
            [1930, 287],
          ],
          '#41262b',
          11,
        )
        if (s === 8) story('daughter')
      }
      if (s === 9) {
        sprite('boat', 2420 + (cut ? u * 49 : 0), 260 + sin(t * 2) * 2)
        if (!cut || u < 8) story('daughter')
      }
      c.translate(cam, 0)
    }
    c.save()
    c.translate(round(w.actorX - (w.inside ? 0 : cam)), round(w.actorY))
    drawActor(c, images, { ...p, x: 0, y: 0 }, w.item)
    c.restore()
    const stone = cover.find((x) => abs(x - p.x) < 29)
    if (ai.hidden && p.crouch && stone !== undefined) parts(stone - cam, 0)
    if (!w.inside) {
      const start = (ash ? 2272 : 1552) - cam
      const width = ash ? 192 : 400
      if (start < 640 && start + width > 0) {
        fx.water(w, ash, start, width)
      }
    }
    if (cut === 'river') {
      if (u > 6 && u < 11.8) {
        for (let i = 0; i < 12; i++)
          rect(
            p.x - cam + sin(t * 5 + i) * 11,
            338 - ((u * 30 + i * 7) % 34),
            2,
            2,
            '#c7d4bc',
          )
      }
    }
    if (cut === 'crush' && !w.inside) {
      c.save()
      c.translate(-cam, 0)
      iron(w.fleet.crusher)
      c.restore()
    }
    fx.light(w, ash, gloom)
    if (hit >= 0 && hit < 0.25 && !reduce.matches)
      rect(0, 0, 640, 360, 'rgba(255,226,147,' + Math.max(0, 1 - hit * 4) + ')')
    c.restore()
    if (cut && cut !== 'caught' && cut !== 'end') {
      const edge = round(11 * ease(u / 0.45))
      rect(0, 0, 640, edge, '#100c13')
      rect(0, 360 - edge, 640, edge, '#100c13')
    }
    const fade = Math.max(
      w.fade / 0.36,
      cut === 'crush' ? Math.max(0, 1 - abs(u - 3.4) * 3.4) : 0,
      cut === 'crush'
        ? Math.max(Math.min(1, (u - 6.1) * 3, (11 - u) * 0.48), ease(u - 27))
        : 0,
      cut === 'end' ? (u - 14) / 3 : 0,
      cut === 'caught' ? u : 0,
    )
    if (fade > 0) rect(0, 0, 640, 360, 'rgba(8,6,14,' + clamp(fade, 0, 1) + ')')
  }
}
