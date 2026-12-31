import { horizon } from './horizon.js'
import { frame as compose } from './camera.js'

import { markers } from './story.js'
import { atmosphere } from './weather.js'
import { crowds } from './residents.js'
import { drawThrong } from './crowd.js'
import { effects } from './effects.js'
import { spells } from './spells.js'
import { harborPainter } from './harbor.js'
import { battlePainter, ritual } from './battle.js'
import { architecture, harbor } from './settlement.js'
import { machinePainter, ease } from './machines.js'
import { drawActor } from './animation.js'
import { cover, clamp } from './world.js'

const names =
  'vessels cloud ruin commons bird craft hamlet ashes details terrain carriage cottage motion'
    .split(' ')
    .concat(Object.keys(spells).map((name) => 'fx-' + name))
export const images = {}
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
  const magic = effects(c, images)
  const { iron, ship, heel } = machinePainter(c, images, glow)
  function parts(x, kind, y = 288) {
    const i = [4, 1, 0, 3][kind],
      size = [70, 93, 64, 34][kind]
    c.drawImage(
      images.details,
      (i % 3) * 224,
      Math.floor(i / 3) * 224,
      224,
      224,
      round(x - size / 2),
      round(y - size + 2),
      size,
      size,
    )
  }
  function flames(x, y, t, scale = 1) {
    glow(x, y - 26 * scale, round(62 * scale), '#ff631480')
    magic.play('blaze', x, y, t, { scale })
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
  const battle = battlePainter({ c, images, glow }, magic)
  const port = harborPainter({ c, images, rect, path, glow }, magic)
  function scenery(w, cam, ash, gloom) {
    c.save()
    c.imageSmoothingEnabled = false
    if (gloom < 1) horizon(c, 0, w.time, cam)
    if (gloom) {
      c.globalAlpha = gloom
      horizon(c, 1, w.time, cam)
      c.globalAlpha = 1
    }
    fx.air(w, ash, gloom)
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
    battle(w)
    c.translate(-cam, 0)
    c.save()
    c.translate(0, -42)
    town.houses(w, ash)
    c.restore()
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
    heel,
    magic,
    port,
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
    heel,
    magic,
    port,
    reduce,
  } = painter(canvas)
  // The burning house, before the sole comes through the roof and after it.
  function siege(w) {
    const { elapsed: u, time: t, cut } = w
    const after = cut === 'crush' && u >= 7
    const strain = cut === 'crush' ? ease((u - 3.6) / 2) : 0
    rect(0, 0, 640, 360, after ? '#241427ae' : '#53151b77')
    if (after || (cut === 'crush' && u > w.impactTime - 0.34)) {
      // The hole follows the outline of the foot. Smoke and sky behind it.
      const edge = [
        [292, 40],
        [300, 62],
        [289, 84],
        [309, 108],
        [326, 97],
        [352, 122],
        [377, 104],
        [406, 126],
        [448, 113],
        [476, 129],
        [505, 103],
        [540, 118],
        [566, 88],
        [560, 62],
        [582, 40],
      ]
      path(edge, '#7f2f35')
      c.save()
      c.beginPath()
      for (const [x, y] of edge) c.lineTo(x, y)
      c.clip()
      glow(438, 118, 130, '#ff8a4599')
      for (let i = 0; i < 9; i++) {
        const v = (t * 0.12 + i / 9) % 1
        glow(310 + i * 31, 130 - v * 100, 34, '#2a1a2ccc')
      }
      c.restore()
      for (let i = 1; i < edge.length; i++)
        path([edge[i - 1], edge[i]], '#2a1822', 5)
      for (const [x, y, dx, dy] of [
        [326, 97, -9, 34],
        [406, 126, 11, 27],
        [505, 103, -6, 38],
      ])
        path(
          [
            [x, y],
            [x + dx, y + dy],
          ],
          '#4a2730',
          6,
        )
    }
    if (strain && !after && u < w.impactTime - 0.34) {
      // Cracks run along the rafters and the ceiling beam sags.
      for (let i = 0; i < 7; i++) {
        const x = 300 + i * 41,
          n = strain * (22 + ((i * 13) % 30))
        path(
          [
            [x, 52],
            [x + 7, 52 + n * 0.4],
            [x - 4, 52 + n * 0.7],
            [x + 5, 52 + n],
          ],
          '#1c1220',
          3,
        )
      }
      path(
        [
          [230, 118],
          [440, 118 + strain * 17],
          [596, 118],
        ],
        '#3d2028',
        11,
      )
      for (let i = 0; i < 46; i++) {
        const v = (t * (0.7 + (i % 5) * 0.12) + i * 0.137) % 1
        if (i / 46 > strain) break
        rect(
          212 + ((i * 97) % 372),
          56 + v * v * 228,
          2 + (i % 3) * 2,
          2 + (i % 4),
          i % 3 ? '#a4785a' : '#50303a',
        )
      }
    }
    if (cut === 'crush' && u > w.impactTime - 0.6 && !after) {
      magic.play('slam', 440, 291, u - w.impactTime, { scale: 1.5 })
      heel(w.fleet.crusher)
      for (let i = 0; i < 34; i++) {
        const v = u - w.impactTime + 0.3
        rect(
          440 + sin(i * 7) * (120 + v * 170),
          60 + ((i * 53) % 90) + v * v * 260 + v * 80,
          8 + (i % 4) * 7,
          6,
          i % 2 ? '#6b3a35' : '#2c1b26',
        )
      }
    }
    if (after) {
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
      flames(548, 268, t, 0.62)
      flames(96, 266, t + 0.8, 0.5)
      glow(440, 200, 120, '#ff674557')
      for (let i = 0; i < 16; i++) {
        const v = (t * 0.21 + i / 16) % 1
        rect(
          300 + ((i * 71) % 270) + sin(t + i) * 7,
          270 - v * 210,
          2,
          2,
          '#ff9d50',
        )
      }
    }
  }
  // Loose timber around Flock while he crawls out of the wreck.
  function rubble(w) {
    const y = 288
    for (let i = 0; i < 13; i++) {
      const x = 1216 + ((i * 47) % 96)
      rect(
        x,
        y - 3 - (i % 3) * 2,
        7 + (i % 4) * 3,
        8,
        i % 3 ? '#51313a' : '#7a4540',
      )
    }
    path(
      [
        [1220, 288],
        [1291, 249],
      ],
      '#2c1b26',
      9,
    )
    path(
      [
        [1222, 286],
        [1290, 248],
      ],
      '#7b4636',
      4,
    )
    flames(1222, 286, w.time, 0.55)
  }
  return function draw(w) {
    const { p, stage: s, cut, time: t, elapsed: u, ai } = w
    const ash = s >= 7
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
    const rite = ritual({ c, glow }, magic, w)
    const story = (name) => drawActor(c, images, w.people.cast[name])
    if (s === 11) {
      rect(0, 0, 640, 360, '#08060e')
      c.restore()
      return
    }
    if (w.inside) {
      rect(0, 0, 640, 360, '#130f19')
      for (let x = 0; x < 640; x += 22)
        rect(x, 0, 20, 360, x % 44 ? '#271822' : '#201720')
      c.drawImage(images.cottage, 0, 0, 640, 360, 24, 13, 592, 318)
      for (let i = 0; i < 3; i++)
        c.drawImage(images.cottage, 0, 335, 640, 24, 24, 330 + i * 11, 592, 12)
      town.door(570, 247, 121, w)

      flames(75, 238, t, 0.44)
      glow(130, 169, 136, '#ffe78562')
      glow(275, 230, 100, '#ffaf4155')
      const elder = w.people.cast.grandfather
      drawActor(c, images, { ...elder, height: 102, x: 460, y: 221 })
      c.drawImage(images.cottage, 374, 225, 125, 22, 370, 212, 116, 20)
      for (let i = 0; i < 26; i++) {
        const dx = sin(i * 12 + t * 0.8) * 56
        rect(293 + dx, 128 + ((i * 37 + t * 6) % 117), 1, 1, '#fff0ae80')
      }

      drawActor(c, images, { ...w.people.cast.mother, height: 104 })
      if (s === 6) siege(w)
    } else {
      // Cache the pixel landscape at its native resolution. Repaint on
      // every camera move and scene change, otherwise at a steady lower rate.
      if (
        w !== lastWorld ||
        cam !== lastCam ||
        t - lastTime >= (cut ? 1 / 40 : 1 / 24) ||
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
      if (s >= 7 && cam > 1500) port.back(w)
      c.save()
      c.translate(0, -42)
      town.ground(w, ash)
      c.restore()
      if (s >= 7 && s < 10) {
        for (const g of w.fleet.guards) {
          if (abs(g.x - cam - 320) < 486)
            iron(g, s === 7 && cut !== 'mages', g.sensor.state === 'alarm')
        }
      }
      if (s === 9) {
        iron(w.fleet.hunter, !cut)
        iron(w.fleet.ford, cut === 'river')
        port.steamer(w)
      }
      if (s >= 7) port.props(w)
      fx.shadows(w)
      rite.under()
      drawThrong(c, images, w, false)
      if (p.z >= 0 || cut) crowds({ c, images, rect, path, glow }, w, ash)
      for (const g of [...w.fleet.guards, w.fleet.hunter])
        if (g.hunt) heel(g, g.hunt.side > 0 ? 1 : 0)
      if (cut === 'mages' && u > w.breakTime - 1.7) heel(w.fleet.guards[2])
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
        if (!cut || u < 8) story('daughter')
      }
      c.translate(cam, 0)
    }
    if (cut === 'escape') {
      c.save()
      c.translate(-cam, 0)
      rubble(w)
      c.restore()
    }
    c.save()
    const z = !cut || cut === 'door' ? p.z : 0
    const retreat = cut === 'door' ? ease((u - 0.58) / 0.52) : 0
    c.translate(round(w.actorX - (w.inside ? 0 : cam)), round(w.actorY + z))
    const size = (w.inside ? 1.96 : 1) * (1 + z * 0.002) * (1 - retreat * 0.2)
    c.scale(size, size)
    c.globalAlpha = 1 - retreat
    drawActor(
      c,
      images,
      { ...p, rear: p.vz < 0 || cut === 'door', x: 0, y: 0 },
      w.item,
    )
    c.restore()
    if (!w.inside) {
      c.save()
      c.translate(-cam, 0)
      if (p.state === 'run' || p.state === 'land') {
        for (let j = 0; j < 6; j++) {
          const a = (t * 3 + j * 0.17) % 1
          glow(
            p.x - p.face * (5 + 27 * a),
            p.y + z - 3 - 9 * a,
            3 + 5 * a,
            a < 0.5 ? '#ecbb683f' : '#b99c7422',
          )
        }
      }
      if (p.z < 0 && !cut) {
        crowds({ c, images, rect, path, glow }, w, ash)
        if (p.z <= -14) town.obstacles(w, ash)
      }
      drawThrong(c, images, w, true)
      if (s === 9) port.surge(w)
      c.restore()
    }
    const stone = cover.find((x) => abs(x - p.x) < 29)
    if (ai.hidden && p.crouch && stone !== undefined) parts(stone - cam, 0)
    if (!w.inside) {
      const start = (ash ? harbor.quay : 1552) - cam
      const width = ash ? harbor.shore - harbor.quay : 448
      if (start < 640 && start + width > 0) fx.water(w, ash, start, width)
      c.save()
      c.translate(-cam, 0)
      for (const a of w.fx.splashes)
        magic.play('splash', a.x, 301, t - a.time, { scale: 0.9 })
      c.restore()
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
    fx.light(w, ash, gloom)
    if (!w.inside) town.foreground(w, ash)
    // Magic makes its own light, so the red dusk does not tint it.
    c.save()
    c.translate(-cam, 0)
    rite.over()
    c.restore()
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
      cut === 'door' ? ease((u - 1.45) / 0.29) : 0,
      cut === 'crush'
        ? Math.max(Math.min(1, (u - 6.55) * 2.4, (11 - u) * 0.48), ease(u - 27))
        : 0,
      cut === 'escape' ? Math.max(1 - u / 1.1, (u - 12) / 0.9) : 0,
      cut === 'river' ? Math.min(1, (u - 10) * 1.6, (12 - u) * 1.3) : 0,
      cut === 'end' ? (u - 14) / 3 : 0,
      cut === 'caught' ? u : 0,
    )
    if (fade > 0) rect(0, 0, 640, 360, 'rgba(8,6,14,' + clamp(fade, 0, 1) + ')')
  }
}
