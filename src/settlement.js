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
// Middle distance ridge. tools/district.py builds the houses on the same line.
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
// Landmarks use the taller cells of landmarks.png, their numbers follow the houses.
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
    [1280, 3, 192],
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
  function facade(type, x, y, size, damage = 0) {
    if (type >= TOWER) {
      c.drawImage(
        images.landmarks,
        (type - TOWER) * 192,
        damage ? 288 : 0,
        192,
        288,
        round(x - size / 2),
        round(y - size * 1.5),
        size,
        round(size * 1.5),
      )
      return
    }
    c.drawImage(
      images.street,
      type * 192,
      damage * 192,
      192,
      192,
      round(x - size / 2),
      round(y - size),
      size,
      size,
    )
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
        c.fillStyle = '#f1dcae'
        c.fillRect(2, -82, 17, 60)
        c.fillStyle = '#c99767'
        c.fillRect(16, -82, 3, 60)
      }
      c.fillStyle = burnt ? '#2c1b26' : '#8a5a3f'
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
    sprite(ash ? 'skyline-ash' : 'skyline', -cam * 0.29, 0)
    if (!ash)
      for (const [x, y] of [
        [184, 187],
        [1014, 187],
        [1304, 192],
        [1364, 178],
      ])
        farSails(x - cam * 0.29, y, t + x)
    const off = round(cam * 0.64)
    sprite(ash ? 'quarter-ash' : 'quarter', -off, 0)
    sails(244 - off, 157, 0.56, t * 0.6 * (w.wind ?? 1) ** 0.3, ash)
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
  function farSails(x, y, t) {
    if (x < -20 || x > 660) return
    for (let i = 0; i < 4; i++) {
      const a = t * 0.7 + (i * Math.PI) / 2
      path(
        [
          [x, y],
          [x + sin(a) * 19, y - Math.cos(a) * 19],
        ],
        '#5d959c',
        3,
      )
    }
  }
  function houses(w, ash) {
    const { cam, time: t } = w
    const scorched = ash || w.cut === 'escape'
    for (const x of [
      22, 193, 433, 738, 917, 1112, 1170, 1435, 1730, 1980, 2160, 3420, 3530,
    ]) {
      if (abs(x - cam - 320) > 444 || (!ash && x > 1500)) continue
      const h = 142 + (x % 71),
        y = street(x),
        a = round(x - h * 0.42)
      if (scorched) {
        // Whole charred trees, rooted a few pixels below the soil line.
        const width = round(h * 0.94)
        c.drawImage(
          images.burnt,
          (x % 3) * 160,
          0,
          160,
          192,
          round(x - width / 2),
          round(y - width * 1.2 + 5),
          width,
          round(width * 1.2),
        )
        if (x % 2) flames(x - 4, y + 3, t + x, 0.52)
        for (let i = 0; i < 3; i++) {
          const v = (t * 0.33 + i / 3 + x * 0.17) % 1
          rect(
            x + sin(x + i * 4) * 34 + v * 18,
            y - 66 - v * 62,
            2,
            2,
            '#ff9b48',
          )
        }
        continue
      }
      const gust = sin(t * 1.6 + x) * (w.wind ?? 1)
      c.drawImage(
        images.tree,
        0,
        108,
        160,
        84,
        a,
        round(y - h * 0.45),
        round(h * 0.84),
        round(h * 0.45),
      )
      c.drawImage(
        images.tree,
        0,
        0,
        160,
        116,
        a + round(gust),
        round(y - h),
        round(h * 0.84),
        round(h * 0.61),
      )
      sprite(
        'leaves',
        a + 2 * gust,
        y - h * 0.76,
        round(h * 0.67),
        round(h * 0.78),
      )
    }
    // Landmarks stand one row behind the houses.
    for (const a of [...w.town.buildings].sort((a, b) => b.type - a.type)) {
      if (abs(a.x - cam - 320) > 445 || (!ash && a.x > 1500)) continue
      const { x, y, width: n, type, damage } = a
      facade(type, x, y + (type >= TOWER ? 3 : 0), n, damage)
      if (type === MILL)
        sails(x, y + 3 - n * 0.95, n / 192, t * 0.5 + 0.4, damage > 0)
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
      parts(645, 1)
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
      for (let x = 265; x < 350; x += 14) {
        const y = street(x)
        path(
          [
            [x - 6, y - 20],
            [x, y - 4],
            [x + 5, y - 26],
          ],
          '#619b35',
          3,
        )
        rect(x - 4, y - 9, 8, 6, '#db6924')
      }
    }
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
      c.drawImage(images.earth, ((x % 256) + 256) % 256, 0, 8, 96, x, y, 8, 96)
      if (!ash && (x < 460 || x > 1330 || x % 88 < 48)) {
        for (let i = 0; i < 3; i++) {
          const h = sin(x * 6 + i) * 4 + 7
          path(
            [
              [x + i * 2, y],
              [x + sin(t * 3 + x + i) * (w.wind ?? 1) * 2 + i * 2, y - h],
            ],
            i === 1 ? '#acc342' : '#537e31',
            2,
          )
          if (!i && x % 40 === 0)
            rect(x, y - h, 3, 3, x % 80 ? '#fff2b2' : '#ff8854')
        }
      }
    }
    for (const [a, y, b] of w.walls)
      for (let x = a; x < a + b; x += 16)
        for (let j = y; j < 288; j += 16) cel('tiles', x, j, 16, 16, 2, +ash)
  }
  return { back, houses, ground }
}
