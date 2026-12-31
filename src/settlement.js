import { smoke } from './horizon.js'
import { entity } from './animation.js'
import { ease } from './machines.js'
const { abs, round, sin } = Math
// The harbour of the burning town. The river spans quay to shore.
export const harbor = {
  quay: 2272,
  gangway: 2436,
  end: 2480,
  ship: 2476,
  shore: 3240,
}
// Shared baseline for the middle distance.
export const ridge = (x) => 246 + 9 * sin(x / 171) + 5 * sin(x / 57 + 2)
// Keep the checkpoint landings flat. The downslope meets the wooden pier.
export function street(x) {
  return (
    288 -
    10 * ease((x - 244) / 123) +
    10 * ease((x - 372) / 88) -
    16 * ease((x - 856) / 114) +
    16 * ease((x - 1050) / 180) -
    8 * ease((x - 1320) / 80) +
    8 * ease((x - 1410) / 135)
  )
}
// Keep the landmark identifiers stable across the intact and burned sets.
const TOWER = 10,
  MILL = 11,
  CHAPEL = 12,
  GRANARY = 13,
  GATE = 14,
  LIGHTHOUSE = 15,
  WAREHOUSE = 16
export function settlement(stage) {
  const buildings = [
    [380, 0, 144],
    [594, 1, 132],
    [820, 2, 192],
    [1020, 5, 173],
    [1280, 3, 238],
    [1460, 6, 127],
    [1610, 4, 207],
    [1790, 5, 180],
    [1910, 2, 144],
    [2100, WAREHOUSE, 190],
    [104, MILL, 172],
    [236, GRANARY, 126],
    [502, TOWER, 158],
    [706, CHAPEL, 150],
    [1132, TOWER, 142],
    [2236, GATE, 190],
    [3336, LIGHTHOUSE, 186],
  ].map(([x, type, size], i) => ({
    ...entity(
      'building' + i,
      x,
      street(x) - 3,
      size,
      size,
      'background',
      type === 3 ? 'door' : 'none',
    ),
    type,
    damage: stage >= 7 && x < harbor.shore ? 1 + (i % 2) : 0,
    door: 0,
  }))
  return { buildings }
}
export function architecture(ctx) {
  const { c, images, rect, sprite, cel, path, glow, flames, parts } = ctx

  // Hand-separated cutouts share a bottom-centred pivot, including rubble.
  function prop(page, id, x, y, n, stretch = 1, flip = false) {
    c.save()
    c.translate(round(x), round(y))
    if (flip) c.scale(-1, 1)
    c.drawImage(
      images[page],
      (id % 3) * 224,
      Math.floor(id / 3) * 224,
      224,
      224,
      -round(n / 2),
      -round(n * stretch),
      round(n),
      round(n * stretch),
    )
    c.restore()
  }
  function facade(type, x, y, n, damage = 0) {
    if (type === LIGHTHOUSE) return prop('ashes', 5, x, y, n * 1.14)
    if (damage) {
      const id =
        type === MILL
          ? 3
          : type === TOWER || type === CHAPEL
            ? 1
            : type === WAREHOUSE || type === 4
              ? 4
              : type === GATE
                ? 2
                : 0
      return prop(
        'ashes',
        id,
        x,
        y,
        n,
        type >= TOWER ? 1.12 : damage === 2 ? 0.63 : 0.94,
        x % 3 === 0,
      )
    }
    if (type === GATE) return prop('details', 5, x, y, n)
    const id =
      type === MILL
        ? 0
        : type === CHAPEL
          ? 4
          : type === TOWER
            ? 2
            : ([1, 3, 3, 1, 1, 3, 1][type] ?? 1)
    const h =
      type === MILL
        ? 1.09
        : type === TOWER
          ? 1.22
          : type === GRANARY
            ? 0.76
            : type === 3
              ? 1.02
              : type === 5
                ? 0.75
                : 0.91
    if (type === 1 || type === 3) prop('commons', 3, x, y, n, h, type === 1)
    else if (type === 5) prop('commons', 1, x, y, n, 0.96)
    else prop('hamlet', id, x, y, n, h)
    if (type === 2) prop('details', 1, x - 39, y, 86)
    if (type === 5) prop('details', 2, x + 58, y, 68)
    if (type === 3) prop('commons', 5, x + 99, y, 67)
  }
  // Canvas sails around a windmill hub. A burnt mill keeps two bare arms.
  function sails(x, y, size, t, burnt) {
    c.save()
    c.translate(round(x), round(y))
    c.rotate(burnt ? 0.5 : t)
    c.scale(size, size)
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2)
      if (burnt && i % 3 === 0) continue
      c.fillStyle = burnt ? '#2c1b26' : '#3a2230'
      c.fillRect(-2, -86, 4, 86)
      if (!burnt) {
        c.fillStyle = '#c2a574'
        c.fillRect(2, -82, 17, 60)
        c.fillStyle = '#846343'
        c.fillRect(16, -82, 3, 60)
      }
      if (!burnt) {
        for (let k = 0; k < 5; k++) {
          c.fillStyle = k % 2 ? '#72503980' : '#ffe4ad90'
          c.fillRect(2 + k * 3, -82, 2, 60)
        }
      }
      c.fillStyle = burnt ? '#2c1b26' : '#664235'
      for (let y = -82; y < -20; y += 12) c.fillRect(2, y, burnt ? 9 : 17, 2)
    }
    c.fillStyle = '#3a2230'
    c.fillRect(-6, -6, 12, 12)
    c.fillStyle = '#ffba4a'
    c.fillRect(-3, -3, 6, 6)
    c.restore()
  }
  function back(w, ash) {
    const { cam, time: t } = w
    const burning = ash || w.stage === 6 || w.invasion > 5

    const off = round(cam * 0.61)
    c.save()
    for (let i = 0; i < 31; i++) {
      const x = 64 + i * 91 - off
      if (x < -115 || x > 755) continue
      const y = ridge(x + off) + 9
      c.globalAlpha = ash ? 0.56 : 0.72
      const h = 84 + ((i * 31) % 53)
      prop(
        ash ? 'ashes' : 'hamlet',
        ash ? [2, 4, 0, 1][i % 4] : [5, 1, 2, 5, 4, 3, 5][i % 7],
        x,
        y,
        h,
        1,
        i % 2,
      )
    }
    c.restore()
    if (!burning) return
    // Fires stand on the ridge, never in the sky between two roofs.
    for (let i = 0; i < 26; i++) {
      const x = 74 + i * 101 + ((i * 37) % 48)
      if (x - off < -40 || x - off > 680) continue
      const k = ash ? 1 : ease((w.invasion - 5 - (i % 5)) / 2)
      if (k)
        flames(x - off, ridge(x) + 3, t + i * 0.37, (0.42 + (i % 3) * 0.13) * k)
    }
  }
  function houses(w, ash) {
    const { cam, time: t } = w
    const scorched = ash || w.cut === 'escape'
    for (const x of [
      22, 193, 433, 738, 917, 1112, 1170, 1435, 1730, 1980, 2160, 3420, 3530,
    ]) {
      if (abs(x - cam - 320) > 444 || (!ash && x > 1500)) continue

      const h = 146 + (x % 95),
        y = street(x)
      const gust = sin(t * 1.4 + x) * 0.012 * (w.wind ?? 1)
      c.save()
      c.translate(x, y + 4)
      c.rotate(gust)
      if (!scorched && x % 5 !== 2)
        prop('commons', x % 4 === 1 ? 0 : 2, 0, 0, h, 1.02, x % 2)
      else
        prop(
          scorched ? 'ashes' : 'hamlet',
          scorched ? 2 : 5,
          0,
          0,
          h,
          1.07,
          x % 2,
        )
      c.restore()
      if (scorched && x % 2) flames(x, y, t + x, 0.55)
    }
    // Landmarks stand one row behind the houses.
    for (const a of [...w.town.buildings].sort((a, b) => b.type - a.type)) {
      if (abs(a.x - cam - 320) > 445 || (!ash && a.x > 1500)) continue
      const { x, y, width: n, type, damage } = a
      // Stone plinths meet the yard even where the slope cuts the sprite.
      rect(x - n * 0.37, y - 15, n * 0.74, 18, '#413134')
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 10; j++)
          rect(
            x - n * 0.36 + j * n * 0.07 + (i % 2) * 4,
            y - 13 + i * 5,
            n * 0.07 - 1,
            4,
            (j + i) % 2 ? '#766052' : '#866952',
          )
      facade(type, x, y + (type === 3 ? 15 : 8), n, damage)
      if (!damage && type === 3) smoke(c, x - 53, y - n * 0.78, t, 0.83)
      if (!damage && type === 5) smoke(c, x - 13, y - n * 0.74, t, 0.72)
      if (!damage && type === 3) door(1311, street(1311) - 6, 52, w)
      if (type === MILL)
        sails(
          x,
          y + 3 - n * (damage ? 0.86 : 0.8),
          n / 205,
          t * 0.5 + 0.4,
          damage > 0,
        )
      if (!damage && type === TOWER) {
        c.save()
        c.translate(x - 1, y - n * 1.18)
        c.rotate(sin(t * 3 + x) * 0.09)
        path(
          [
            [0, 0],
            [10, 1],
            [19, sin(t * 5) * 2],
            [16, 6],
            [6, 5],
            [0, 7],
          ],
          '#913536',
        )
        c.restore()
      }
      if (type === LIGHTHOUSE) {
        glow(x, y - n * 1.13, 92, '#ffdf9155')
        glow(x, y - n * 1.13, 26, '#fff3c0aa')
      }
      if (a.door) rect(x - 11, y - 30, round(22 * a.door), 30, '#2d1f29')
      if (damage && type === GATE) flames(x + 70, y + 3, t + 1, 0.6)
      else if (damage) {
        flames(x - n * 0.2, y + 3, t + x, 0.86)
        if (type < TOWER)
          flames(x + n * 0.2, y - (damage === 1 ? n * 0.42 : -3), t + 0.7, 0.72)
      } else if (type !== 4) {
        glow(x + n * 0.24, y - n * 0.22, 36, '#ffbf4f55')
      }
    }
    if (!ash) {
      prop('commons', 5, 633, street(633), 80)
      for (const x of [56, 120, 184, 297, 749, 929, 1120, 1184, 1393, 1457])
        parts(x, 2, street(x))
      for (const x of [23, 155, 290, 442, 741, 933, 1071, 1160, 1380, 1480])
        parts(x + sin(t + x), 3, street(x))
      // A dry branch beside the mage blooms after the optional interaction.
      const growth = w.town.sprout ? ease((t - w.town.sprout.time) / 2) : 0
      const y = street(1130)
      path(
        [
          [1130, y],
          [1133, y - 19],
          [1128, y - 33],
        ],
        '#563023',
        5,
      )
      for (const k of [-1, 1]) {
        const ex = 1130 + k * (9 + growth * 12),
          ey = y - 27 - growth * (21 + k * 5)
        path(
          [
            [1133, y - 19],
            [ex, ey],
          ],
          growth ? '#76b454' : '#74402c',
          3,
        )
        if (growth) {
          glow(ex, ey, growth * 23, '#b3ff82bb')
          for (let i = 0; i < 5; i++) {
            const h = round(growth * (i + 2))
            rect(
              ex + sin(i * 4) * h - 2,
              ey + sin(i * 3 + 1) * h - 2,
              h,
              h,
              i % 2 ? '#8fd458' : '#ffe791',
            )
          }
        }
      }
      for (let x = 267; x < 348; x += 24)
        prop('details', 3, x + sin(t * 2 + x), street(x), 29 + (x % 9))
    }
  }
  function door(x, y, h, w) {
    const u = w.cut === 'door' ? w.elapsed : 0
    const open = ease((u - 0.2) / 0.35) * (1 - ease((u - 1.05) / 0.45))
    if (!open) return
    const width = Math.round(h * 0.56)
    const l = x - Math.floor(width / 2)
    rect(l - 3, y - h - 3, width + 6, h + 3, '#34202a')
    rect(l, y - h, width, h, '#130f1b')
    const panel = round(width * (1 - open))
    if (panel && h > 100) {
      c.drawImage(images.cottage, 554, 124, 72, 137, l, y - h, panel, h)
    } else if (panel) {
      rect(l, y - h, panel, h, '#683828')
      for (let i = 0; i < panel; i += 5) rect(l + i, y - h, 1, h, '#a26338')
      for (const a of [0.1, 0.86]) rect(l, y - h + h * a, panel, 3, '#392331')
      rect(l + panel - 3, y - h * 0.44, 3, 4, '#ffc463')
    }
    rect(l - 3, y, width + 6, 3, '#aa8561')
    rect(l - 6, y + 3, width + 12, 3, '#533737')
  }
  const roads = []
  function roadTexture(ash) {
    const tile = document.createElement('canvas')
    tile.width = 640
    tile.height = 193
    const c = tile.getContext('2d')
    const rect = (x, y, w, h, color) => {
      c.fillStyle = color
      c.fillRect(x, y, w, h)
    }
    for (let x = 0; x < 640; x += 8) {
      const y = 5
      // A walkable plane with a rear verge and a lip in front.
      rect(x, y - 5, 8, 96, ash ? '#4e3740' : '#ad774c')
      rect(x, y - 5, 8, 5, ash ? '#302535' : '#5b552c')
      rect(x, y, 8, 5, ash ? '#382b34' : '#825332')
      for (let j = 0; j < 12; j++) {
        const b = sin(x * 1.46 + j * 9.5)
        const sy = y + 6 + j * 7
        const col = ash
          ? ['#61434a', '#533942', '#463441']
          : ['#c48b55', '#cf995c', '#b78050']
        rect(x, sy, 8, 7, col[1 + round(b)])
        if ((x / 8 + j) % 3 !== 0)
          rect(x, sy + 1, 8, 1, ash ? '#825548' : '#dda864')
        if (b > 0.76) rect(x + 3, sy + 4, 4, 1, ash ? '#332433' : '#a36848')
      }
      c.drawImage(
        images.terrain,
        ((x % 640) + 640) % 640,
        ash ? 100 : 0,
        8,
        100,
        x,
        y + 88,
        8,
        100,
      )
    }
    return tile
  }
  function ground(w, ash) {
    const { cam, time: t, stage: s } = w
    const river = ash ? harbor.quay : 1552,
      bank = ash ? harbor.shore : 2000
    for (let x = Math.floor(cam / 8) * 8; x < cam + 648; x += 8) {
      if (x >= river && x < bank) {
        const broken = w.cut === 'river' && w.elapsed > 5.9
        if (ash ? x < harbor.end && !(broken && abs(x - 2394) < 60) : true) {
          if (x % 48 === 0) {
            rect(x, 266, 7, 68, '#69342a')
            rect(x, 265, 8, 3, '#cc8142')
            path(
              [
                [x, 318],
                [x + 27, 290],
              ],
              '#48222b',
              6,
            )
            path(
              [
                [x, 270],
                [x + 23, 276],
                [x + 48, 270],
              ],
              '#60352e',
              2,
            )
          }
          rect(x, 288, 8, 11, '#60332a')
          rect(x, 288, 7, 4, '#d59055')
        }
        continue
      }
      const y = ash ? 288 : round(street(x + 4))
      // One strip per column of the tile, even when the road slopes.
      const road = (roads[+ash] ??= roadTexture(ash))
      c.drawImage(road, ((x % 640) + 640) % 640, 0, 8, 193, x, y - 5, 8, 193)
      if (!ash)
        for (let i = 0; i < 2; i++) {
          const h = 5 + sin(x + i * 5) * 4
          const base = i ? y + 88 : y
          path(
            [
              [x, base],
              [x + sin(t * 3 + x) * 3, base - h],
            ],
            i ? '#899b31' : '#8c9a42',
            2,
          )
        }
    }
    c.save()
    c.translate(0, 42)
    obstacles(w, ash)
    c.restore()
  }
  function obstacles(w, ash) {
    for (const [a, y, b] of w.walls) {
      const h = 288 - y
      const tile = ash ? images.details : images.commons
      c.drawImage(tile, 224, 224 + 131, 224, 93, a - 2, y - 3, b + 4, h + 4)
      rect(a, y, b, 1, ash ? '#dc9352a9' : '#ffe8a7b2')
    }
  }
  function foreground(w, ash) {
    c.save()
    const offset = round(w.cam * 1.18)
    for (let i = 0; i < 29; i++) {
      let x = i * 158 - offset
      if (x < -120 || x > 760) continue
      if ((ash && i > 16 && i < 25) || (!ash && i > 11)) continue
      c.save()
      c.translate(x, 378 + (i % 3) * 14)
      c.rotate(sin(i + w.time * 1.57) * 0.022)
      c.globalAlpha = 0.83
      prop(
        'details',
        ash ? 4 : i % 4 === 0 ? 0 : 3,
        0,
        0,
        104 + (i % 5) * 8,
        0.64,
        i % 2,
      )
      c.restore()
    }
    const g = c.createLinearGradient(0, 298, 0, 360)
    g.addColorStop(0, '#090d2000')
    g.addColorStop(1, '#070a1ae0')
    c.fillStyle = g
    c.fillRect(0, 298, 640, 62)
    c.restore()
  }
  return { obstacles, door, back, houses, ground, foreground }
}
