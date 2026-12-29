// Bake pixelfx effects (https://github.com/patch-gg/pixelfx, MIT) into sheets.
// Usage: node tools/spells.mjs /path/to/pixelfx. Needs Python with Pillow.
import { writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const library = resolve(process.argv[2])
const load = (file) => import(pathToFileURL(join(library, file)).href)
const { loadEffect, renderFrames } = await load('tools/lib/fxlib.mjs')
const { hex } = await load('src/core/color.js')
const { encodePNG } = await load('tools/lib/png.mjs')
const { flameTongue, looped, noiseFor, hotFirst, BIG_LAYERS, BACK_LAYERS } =
  await load('src/fx/fire/_lib.js')

// Grex magic grows from sap green to sunlit gold.
const sap = [
  '#0a1c14',
  '#14402a',
  '#1f7040',
  '#3cae52',
  '#86e45e',
  '#d9f77e',
  '#fff6c0',
  '#ffffff',
]
const ember = [
  '#3a0f16',
  '#6d1a1c',
  '#a82a1e',
  '#dc4a1c',
  '#f97a22',
  '#ffab35',
  '#ffd75a',
  '#fff2a8',
  '#ffffff',
]
// A house fire has no hearth: tongues of different heights stand on an uneven
// line, so the base never reads as a cut edge.
const blaze = {
  meta: {
    name: 'House fire',
    size: [72, 88],
    origin: [36, 80],
    duration: 2,
    loop: true,
    fps: 12,
    options: { palette: ember, seed: 5 },
  },
  draw(p, t, o) {
    const H = hotFirst(o.palette.map(hex)),
      loop = noiseFor(2)
    const noise = (rate, seed, off) => loop(t, rate, seed, off)
    const tongue = (x, y, h, w, n, layers) => {
      const k = 0.8 + 0.3 * noise(3, n + 40)
      flameTongue(p, x, y, h * k, w, 5 * noise(1.5, n), noise, n, H, layers)
    }
    for (const [x, y, h, w, n] of [
      [-19, 0, 27, 6, 1],
      [-7, -3, 47, 9, 2],
      [8, -2, 56, 9, 3],
      [20, 0, 30, 7, 4],
    ])
      tongue(x, y, h, w, n, BACK_LAYERS)
    for (const [x, y, h, w, n] of [
      [-24, 2, 13, 4, 5],
      [-13, 3, 31, 7, 6],
      [1, 4, 40, 9, 7],
      [14, 3, 27, 7, 8],
      [25, 2, 15, 4, 9],
    ])
      tongue(x, y, h, w, n, BIG_LAYERS)
    looped(
      t,
      2,
      15,
      o.seed,
      (r) => ({
        x: r.range(-22, 22),
        v: r.range(26, 48),
        s: r.range(-7, 7),
        life: r.range(0.7, 1.5),
      }),
      (q, age, i) => {
        const x = q.x + q.s * age + Math.sin(age * 7 + i) * 2,
          y = -20 - q.v * age
        const c = H[Math.min(7, 2 + Math.floor((age / q.life) * 6))]
        if (y > -78) p.px(x, y, c)
        if (y > -78 && age < q.life * 0.5) p.px(x, y - 1, c)
      },
    )
  },
}
const list = [
  ['strike', 'impacts/blunt-hit', 20],
  ['sigil', 'arcane/rune-circle', 8, { palette: ember }],
  ['briar', 'nature/root-snare', 15, { palette: ember }],
  ['blaze', blaze, 12],
  ['rune', 'arcane/rune-circle', 8, { palette: sap }],
  ['charge', 'arcane/spell-charge', 15, { palette: sap }],
  ['beam', 'arcane/arcane-beam', 15, { palette: sap }],
  ['column', 'arcane/magic-circle-cast', 10, { palette: sap }],
  ['shield', 'holy/divine-shield', 10, { palette: sap }],
  ['snare', 'nature/root-snare', 15],
  ['thorns', 'nature/thorns', 12],
  ['nova', 'explosions/plasma-explosion', 15, { palette: sap, accent: sap }],
  ['bolt', 'projectiles/plasma-shot', 15, { palette: sap }],
  ['slam', 'impacts/ground-slam', 12, { stone: '#6b4840' }],
  ['blast', 'explosions/small-explosion', 10, { stone: '#6b4840' }, 34],
  ['splash', 'water/splash', 12, { stone: false }],
]
const table = {}
for (const [name, effect, fps, options = {}, limit = Infinity] of list) {
  const fx =
    typeof effect === 'string'
      ? await loadEffect(effect)
      : { mod: effect, meta: effect.meta }
  const r = renderFrames(fx, { fps, bg: 'none', options, actor: false })
  const frames = r.frames.slice(0, limit)
  let x0 = r.w,
    y0 = r.h,
    x1 = 0,
    y1 = 0
  for (const { clear } of frames)
    for (let i = 3; i < clear.length; i += 4) {
      if (clear[i] < 10) continue
      const x = ((i - 3) / 4) % r.w,
        y = Math.floor((i - 3) / 4 / r.w)
      x0 = Math.min(x0, x)
      x1 = Math.max(x1, x + 1)
      y0 = Math.min(y0, y)
      y1 = Math.max(y1, y + 1)
    }
  const w = x1 - x0,
    h = y1 - y0,
    columns = Math.min(frames.length, Math.floor(2040 / w))
  const W = w * columns,
    H = h * Math.ceil(frames.length / columns)
  const sheet = new Uint8ClampedArray(W * H * 4)
  frames.forEach(({ clear }, i) => {
    for (let y = 0; y < h; y++) {
      const from = ((y0 + y) * r.w + x0) * 4
      const to = ((Math.floor(i / columns) * h + y) * W + (i % columns) * w) * 4
      sheet.set(clear.subarray(from, from + w * 4), to)
    }
  })
  const file = `assets/fx-${name}.png`
  writeFileSync(file, encodePNG(W, H, sheet))
  const shrink = `from PIL import Image
im=Image.open('${file}').convert('RGBA')
im.quantize(128,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save('${file}',optimize=True)`
  const done = spawnSync('python3', ['-c', shrink], { stdio: 'inherit' })
  if (done.status) throw Error('Pillow failed on ' + name)
  const [ox, oy] = fx.meta.origin
  table[name] = {
    w,
    h,
    n: frames.length,
    columns,
    fps,
    x: ox - x0,
    y: oy - y0,
    loop: !!fx.meta.loop,
  }
  console.log(name, frames.length, W + 'x' + H)
}
writeFileSync(
  'src/spells.js',
  `// Generated by tools/spells.mjs. Frame size, count, columns, rate and pivot.\nexport const spells = {\n${Object.entries(
    table,
  )
    .map(([k, v]) => `  ${k}: ${JSON.stringify(v)},\n`)
    .join('')}}\n`,
)
