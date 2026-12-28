import { spells } from './spells.js'
const { floor, atan2, hypot, round } = Math
// Plays the sheets baked from pixelfx. Origins match the source effects: feet,
// point of impact or muzzle. Age is in seconds, so pauses hold every frame.
export function effects(c, images) {
  function play(name, x, y, age, o = {}) {
    const a = spells[name]
    if (!a || age < 0) return false
    let i = floor(age * a.fps)
    if (a.loop) i %= a.n
    else if (i >= a.n) return false
    c.save()
    c.translate(round(x), round(y))
    if (o.angle) c.rotate(o.angle)
    c.scale((o.flip ? -1 : 1) * (o.sx ?? o.scale ?? 1), o.scale ?? 1)
    c.globalAlpha *= o.alpha ?? 1
    c.drawImage(
      images['fx-' + name],
      (i % a.columns) * a.w,
      floor(i / a.columns) * a.h,
      a.w,
      a.h,
      -(o.px ?? a.x),
      -(o.py ?? a.y),
      a.w,
      a.h,
    )
    c.restore()
    return true
  }
  // The beam leaves the palm at (25, 49) of its cell and lands 170 px on.
  function beam(x, y, tx, ty, age, alpha = 1, scale = 0.8) {
    play('beam', x, y, age, {
      px: 25,
      py: 49,
      angle: atan2(ty - y, tx - x),
      sx: hypot(tx - x, ty - y) / 170,
      scale,
      alpha,
    })
  }
  return { play, beam }
}
