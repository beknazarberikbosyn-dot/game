import { entity } from './animation.js'
import { ease } from './machines.js'
const { abs, round, sin } = Math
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
    [2100, 3, 175],
    [2680, 6, 173],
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
    damage: stage >= 7 ? 1 + (i % 2) : 0,
    door: 0,
  }))
  return { buildings }
}
export function architecture(ctx) {
  const { c, images, rect, sprite, cel, path, glow, flames, parts } = ctx
  function facade(type, x, y, size, damage = 0) {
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
  function back(w, ash) {
    const { cam } = w
    c.save()
    c.globalAlpha = ash ? 0.6 : 0.31
    for (let x = round(260 - cam * 0.29); x < 640; x += 640)
      sprite('towers', x, 0)
    c.globalAlpha = ash ? 0.58 : 0.71
    for (let i = 0; i < 18; i++) {
      const x = 222 + i * 104 - cam * 0.64
      if (x > -88 && x < 724)
        facade(
          [6, 0, 3, 4, 5, 2, 0][i % 7],
          x,
          255 - 18 * sin(i * 5),
          77 + ((i * 49) % 68),
          ash && i % 3 === 0 ? 1 : 0,
        )
    }
    c.restore()
  }
  function houses(w, ash) {
    const { cam, time: t } = w
    for (const x of [
      22, 193, 433, 738, 917, 1112, 1170, 1435, 1730, 1980, 2160, 2740,
    ]) {
      if (abs(x - cam - 320) > 444) continue
      const h = 142 + (x % 71),
        y = street(x),
        a = round(x - h * 0.42)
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
      if (ash) continue
      const gust = sin(t * 1.6 + x) * (w.wind ?? 1)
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
    for (const a of w.town.buildings) {
      if (abs(a.x - cam - 320) > 445 || (!ash && a.x > 1500)) continue
      const { x, y, width: n, type, damage } = a
      facade(type, x, y, n, damage)
      if (a.door) rect(x - 11, y - 30, round(22 * a.door), 30, '#2d1f29')
      if (damage) {
        flames(x - n * 0.22, y - 25, t)
        flames(x + n * 0.24, y - (damage === 1 ? 72 : 20), t)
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
    const river = ash ? 2272 : 1552,
      bank = ash ? 2464 : 2000
    for (let x = Math.floor(cam / 8) * 8; x < cam + 648; x += 8) {
      if (x >= river && x < bank) {
        if (s < 10 && !(w.cut === 'river' && w.elapsed > 6)) {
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
