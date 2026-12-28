import { actor, animate, drawActor } from './animation.js'
import { ridge } from './settlement.js'
const { sin, floor, abs, round, hypot, atan2 } = Math
const kinds = ['mage', 'warden', 'mage']
const runners = ['farmer', 'child', 'weaver', 'traveller', 'mother', 'smith']
// Small people on the middle plane: fleeing families and mages of other wards.
export function district() {
  return {
    mages: Array.from({ length: 6 }, (_, i) =>
      actor('ward' + i, kinds[i % 3], 0, 0),
    ),
    runners: Array.from({ length: 16 }, (_, i) => ({
      ...actor('far' + i, runners[i % 6], 0, 0),
      vx: 58 + ((i * 29) % 34),
      start: i * 173 + ((i * 61) % 80),
    })),
  }
}
export function districtStep(w, dt) {
  if (w.stage < 6 && w.invasion < 3) return
  for (const [i, a] of w.ward.mages.entries())
    animate(a, i % 3 === 1 ? 'point' : 'cast', 'angry', dt)
  for (const a of w.ward.runners) animate(a, 'run', 'fear', dt)
}
const SITE = 330,
  CYCLE = 7.5
export function battlePainter({ c, images, glow }, fx) {
  const span = (w) => (w.stage >= 7 ? 2620 : 1720)
  function person(a, x, y, face, scale) {
    c.save()
    c.translate(round(x), round(y))
    c.scale(scale, scale)
    drawActor(c, images, { ...a, x: 0, y: 0, face })
    c.restore()
  }
  function crowd(w, off) {
    const width = span(w)
    for (const [i, a] of w.ward.runners.entries()) {
      const run = a.start + w.time * a.vx,
        x = i % 4 ? run % width : width - (run % width)
      if (x - off < -20 || x - off > 660) continue
      person(a, x - off, ridge(x) + 11 + (i % 3) * 3, i % 4 ? 1 : -1, 0.52)
    }
  }
  // Every ward casts on its own clock at the nearest giant behind the roofs.
  function wards(w, off, giants) {
    const { cam, time } = w
    for (let i = 0; i * SITE < span(w); i++) {
      const X = 96 + i * SITE + ((i * 53) % 70),
        x = X - off,
        y = ridge(X) + 7
      if (x < -260 || x > 900) continue
      const u = (time + i * 2.9) % CYCLE
      let target = null
      for (const g of giants) {
        if (!g.chest) continue
        const tx = g.x - cam + g.chest[0] * g.scale,
          ty = g.y + g.chest[1] * g.scale
        if (abs(tx - x) < (target ? abs(target[0] - x) : 420)) target = [tx, ty]
      }
      const face = target && target[0] < x ? -1 : 1
      if (u > 0.6 && u < 6) fx.play('rune', x, y, u, { scale: 0.42 })
      if (u > 5) fx.play('shield', x, y, u, { scale: 0.62, alpha: 0.75 })
      person(w.ward.mages[i % 6], x - 8, y, face, 0.52)
      person(w.ward.mages[(i + 2) % 6], x + 9, y + 2, face, 0.52)
      glow(x, y - 20, 34, '#8cff7a44')
      if (!target) {
        fx.play('column', x, y, u - 1, { scale: 0.7 })
        continue
      }
      const [tx, ty] = target,
        from = [x + face * 12, y - 26]
      const angle = atan2(ty - from[1], tx - from[0]),
        reach = hypot(tx - from[0], ty - from[1])
      if (i % 3 === 1 && u > 2 && u < 3.8)
        fx.beam(...from, tx, ty, u, 0.8, 0.45)
      else if (i % 3 !== 1)
        for (const start of [1.5, 2.3, 3.1]) {
          const k = ((u - start) * 230) / reach
          if (k > 0 && k < 1)
            fx.play(
              'bolt',
              from[0] + (tx - from[0]) * k,
              from[1] + (ty - from[1]) * k,
              u,
              {
                angle,
                scale: 0.55,
              },
            )
          fx.play('nova', tx, ty, u - start - reach / 230, { scale: 0.42 })
        }
      if (i % 3 === 1) fx.play('nova', tx, ty, u - 3.6, { scale: 0.6 })
      fx.play('blast', x + 74 - ((i * 47) % 150), y + 4, u - 5.2, {
        scale: 0.42,
      })
    }
  }
  return (w) => {
    const off = round(w.cam * 0.64)
    if (w.stage < 6 && w.invasion < 4) return
    crowd(w, off)
    wards(
      w,
      off,
      w.stage >= 7
        ? w.fleet.march
        : w.fleet.ships.filter((a) => a.drop === 1).map((a) => a.cargo),
    )
  }
}
const easeIn = (t) => Math.min(1, Math.max(0, t))
// The last stand by the ruined clock tower, in the foreground.
export function ritual({ c, glow }, fx, w) {
  const u = w.elapsed,
    end = w.breakTime,
    g = w.fleet.guards[2]
  if (w.cut !== 'mages') return { under() {}, over() {} }
  const snap = end - 2.8
  const mages = w.people.city.filter((a) => a.role === 'defend' && a.active)
  const [cx, cy] = g.chest ? [g.x + g.chest[0], g.y + g.chest[1]] : [g.x, 90]
  return {
    under() {
      if (u < end)
        for (const a of mages)
          fx.play('rune', a.x, 291, u + a.x, {
            scale: 0.62,
            alpha: easeIn((u - 1.2) / 0.8) * easeIn((end - 0.3 - u) * 3),
          })
      for (const [i, foot] of g.feet.entries()) {
        // Hold the wrapped frames while the mages sing, then let them shatter.
        const start = 2.6 + i * 0.35,
          age = u - start
        const held =
          u > snap
            ? 1.75 + u - snap
            : age < 0.75
              ? age
              : 0.75 + ((age - 0.75) % 0.9)
        if (age > 0)
          fx.play('snare', g.x + foot.ankle[0], 289, held, { scale: 1.15 })
      }
      fx.play('nova', 1608, 236, u - end + 0.27, { scale: 0.9 })
      fx.play('slam', 1610, 289, u - end, { scale: 1.05 })
      fx.play('thorns', 1552, 289, u - 4.4, { flip: true, scale: 0.86 })
      fx.play('thorns', 1548, 289, u - 7.2, { flip: true, scale: 0.7 })
    },
    over() {
      for (const [i, a] of mages.entries()) {
        const x = a.x + a.face * 14,
          y = a.y - 34
        if (u > 2 && u < 4.2)
          fx.play('charge', x, y + 4, u + i * 0.3, { scale: 0.38 })
        const from = 4 + i * 0.35
        if (u > from && u < snap - 0.1)
          fx.beam(
            x,
            y,
            cx + (i - 1) * 15,
            cy + 18 - i * 13,
            u + i * 0.2,
            0.92,
            0.5,
          )
      }
      for (const at of [4.3, 6.1, 7.9, snap - 0.4])
        fx.play('nova', cx, cy + 6, u - at, { scale: at > 8 ? 0.85 : 0.55 })
      // The dome bursts at the touch of the sole, then nothing is left between.
      const crack = end - 0.27
      if (u > snap + 0.2 && u < crack) {
        const k = easeIn((u - snap - 0.2) * 3)
        fx.play('shield', 1608, 296, u, { scale: 2.1 * k, alpha: 0.72 })
        glow(1608, 250, 90, '#a4ff7a55')
      }
      // Only their light is left, rising past the foot.
      if (u > end + 0.3)
        for (let i = 0; i < 26; i++) {
          const v = (u - end - 0.3) * (9 + (i % 7) * 4) - (i % 5) * 7
          if (v < 0 || v > 150) continue
          c.globalAlpha = 1 - v / 150
          const x = 1566 + ((i * 37) % 88) + sin(u * 1.7 + i) * 6
          glow(x, 284 - v, 6, '#b8ff86aa')
          c.fillStyle = '#e8ffb0'
          c.fillRect(round(x), round(284 - v), 2, 2)
        }
      c.globalAlpha = 1
    },
  }
}
