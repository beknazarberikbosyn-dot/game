import { actor, animate, entity, drawActor } from './animation.js'
import { street } from './settlement.js'
import { cries, pleas } from './crowd.js'

const { cos, sin } = Math

// home, errand, task, shelter, first action and response. Nearby pairs share a clock.
const errands = [
  ['child', 129, 210, 'wave', 380],
  ['farmer', 380, 292, 'work', 380, 'hoe'],
  ['elder', 348, 352, 'sit', 380],
  ['merchant', 569, 615, 'carry', 594, 'basket'],
  ['traveller', 714, 676, 'listen', 820],
  ['apothecary', 852, 852, 'listen', 820],
  ['weaver', 1020, 958, 'work', 1020, 'basket'],
  ['mage', 1098, 1150, 'cast', 1280],
  ['smith', 1191, 1195, 'listen', 1280],
  ['warden', 1408, 1372, 'look', 1460],
  ['child', 1440, 1502, 'wave', 1460],
  ['farmer', 1510, 1545, 'carry', 1660, 'basket'],
  ['traveller', 1600, 1568, 'talk', 1660],
]
const chats = [
  [
    0,
    1,
    [
      ['Он опять унёс мою ленту!', 'He took my ribbon again!'],
      [
        'Свистни. Он думает, ты с ним играешь.',
        'Whistle. He thinks you’re playing.',
      ],
      ['А если завтра дождь?', 'What if it rains tomorrow?'],
      [
        'Тогда репа вырастет с твою голову.',
        'Then the turnips will grow as big as your head.',
      ],
    ],
  ],
  [
    1,
    2,
    [
      [
        'В этом году яблоки раньше поспели.',
        'The apples came early this year.',
      ],
      [
        'Оставь первые на ветке. Так моя мать учила.',
        'Leave the first ones on the branch. My mother taught me that.',
      ],
      ['Для птиц?', 'For the birds?'],
      [
        'А кто ещё весной разнесёт семена?',
        'Who else will carry the seeds in spring?',
      ],
    ],
  ],
  [
    3,
    4,
    [
      [
        'Две меры за мешок? Мы же вчера сговорились!',
        'Two measures a sack? We had a deal!',
      ],
      [
        'На заставе Ордграда теперь берут и за телегу.',
        'Ordgrad charges for the cart now, too.',
      ],
      ['Им мало нашей руды?', 'Our ore isn’t enough for them?'],
      [
        'Говорят, их кузни и ночью не гаснут.',
        'They say their forges burn all night.',
      ],
    ],
  ],
  [
    5,
    6,
    [
      [
        'Моя малышка опять у вас за нитками была?',
        'Was my little girl asking you for thread again?',
      ],
      [
        'Шьёт тебе карман. Я обещала не говорить.',
        'She’s sewing you a pocket. I promised not to tell.',
      ],
      ['Так вот куда делась моя иголка…', 'So that’s where my needle went…'],
      ['Ты уж сделай удивлённое лицо.', 'Just make sure to look surprised.'],
    ],
  ],
  [
    7,
    8,
    [
      [
        'Почернело всё. Придётся рубить?',
        'It’s all gone black. Do I cut it down?',
      ],
      [
        'Слышишь? Корни ещё пьют. Дай мне руку.',
        'Listen. The roots still drink. Give me your hand.',
      ],
      ['А моему сыну передастся дар?', 'Will my boy inherit the gift?'],
      [
        'Мы, грекс, с ним рождаемся. Слушать лес учимся.',
        'We Grex are born with it. Listening to the forest takes practice.',
      ],
    ],
  ],
  [
    9,
    10,
    [
      [
        'За перевалом лес будто притих.',
        'The woods beyond the pass have fallen quiet.',
      ],
      ['А солдаты могут сюда пройти?', 'Can the soldiers get through?'],
      [
        'До сих пор корни разворачивали их повозки.',
        'The roots always turned their wagons back.',
      ],
      [
        'Смотри, а вот птицы летят прямо!',
        'Look, the birds fly straight across!',
      ],
    ],
  ],
  [
    11,
    12,
    [
      [
        'Передай сестре, что мы оставили ей место.',
        'Tell your sister we saved her a seat.',
      ],
      ['На той лодке? Она и так полна!', 'On that boat? It’s already full!'],
      ['Тогда я пойду по мосту.', 'Then I’ll walk across the bridge.'],
      [
        'Погоди, у воды сильный ветер.',
        'Wait. The wind is strong by the water.',
      ],
    ],
  ],
]
const calls = [
  ['Кто-нибудь видел мою маму?', 'Has anyone seen my mother?'],
  ['Бросай мешки! К лодкам!', 'Leave the sacks! To the boats!'],
  ['Держись за меня!', 'Hold on to me!'],
  ['Под арку, скорей!', 'Under the arch, quickly!'],
]
export function population() {
  const villagers = errands.map(([kind, x, to, job, refuge, item], i) => ({
    ...actor('local' + i, kind, x, street(x)),
    home: x,
    to,
    job,
    refuge,
    item,
    delay: (i % 5) * 0.4,
    near: false,
    greet: 0,
    route: 'daily',
  }))
  const city = [
    'smith',
    'child',
    'weaver',
    'elder',
    'traveller',
    'farmer',
    'warden',
    'mage',
    'warden',
  ].map((kind, i) => ({
    ...actor(
      'city' + i,
      kind,
      i < 6 ? 1540 + 59 * i : 1790 + 66 * (i - 6),
      288,
    ),
    goal: i < 6 ? 2290 + 16 * i : 1580 + 28 * (i - 6),
    role: i < 6 ? 'flee' : 'defend',
  }))
  const cast = {}
  for (const [kind, x] of [
    ['mother', 358],
    ['grandfather', 408],
    ['daughter', 1944],
    ['apothecary', 1908],
    ['child', 860],
  ])
    cast[kind] = actor('story' + kind, kind, x, 288)
  return {
    villagers,
    city,
    cast,
    roles: Object.entries(cast),
    dog: entity('dog', 176, 288, 30, 18, 'ground'),
    dropped: [],
    voice: null,
  }
}
function walk(a, x, speed, dt) {
  const delta = x - a.x
  a.vx = Math.sign(delta) * Math.min(speed, Math.abs(delta) / dt)
  if (Math.abs(delta) < 0.1) a.vx = 0
  if (a.vx) a.face = Math.sign(a.vx)
  a.x += dt * a.vx
  return !!a.vx
}
function local(w, a, i, dt) {
  const t = w.time + a.delay,
    disaster = w.invasion - a.delay
  let state = a.job,
    emotion = 'neutral'
  if (!a.active) return
  a.vx = 0
  if (disaster > 0) {
    a.route = disaster < 2 ? 'notice' : disaster < 4 ? 'panic' : 'escape'
    if (disaster > 2 && a.item) {
      w.people.dropped.push(entity('lost' + i, a.x, a.y, 12, 9, 'ground'))
      a.item = null
    }
    emotion = disaster > 2 ? 'fear' : 'surprise'
    state = disaster > 2 ? 'fear' : 'surprise'
    if (disaster > 4) {
      if (walk(a, a.refuge, 104 + 3 * i, dt)) state = 'run'
      else {
        a.route = a.refuge > 1600 ? 'evacuated' : 'sheltered'
        a.opacity = Math.max(0, (a.opacity ?? 1) - dt * 2)
        if (!a.opacity) a.active = false
      }
    }
  } else {
    const period = i === 0 || i === 10 ? 4.2 : 13 + i * 0.41
    const target = t % period < period * 0.67 ? a.to : a.home
    const friend = Math.abs(w.p.x - a.x) < 59 && !w.room && w.stage < 6
    if (friend && !a.near) a.greet = 1.2
    a.near = friend
    a.greet -= dt
    if (walk(a, target, i === 0 || i === 10 ? 90 : 28 + i, dt))
      state = i === 0 || i === 10 ? 'run' : 'walk'
    else if (a.greet > 0) {
      state = i === 5 ? 'talk' : 'wave'
      emotion = 'smile'
      a.face = w.p.x < a.x ? -1 : 1
    } else if ([4, 6, 8, 10, 12].includes(i)) a.face = -1
    else a.face = 1
  }
  a.y = street(a.x)
  if (
    (a.route === 'escape' || a.route === 'sheltered' || a.route === 'daily') &&
    a.refuge < 1600
  ) {
    const house = w.town.buildings.find((b) => b.x === a.refuge)
    if (
      house &&
      Math.abs(a.x - house.x) < 15 &&
      (a.vx || a.route === 'sheltered')
    )
      house.door = 1
  }
  if (a.vx && Math.floor(a.phase / Math.PI) !== a.lastStep) {
    a.lastStep = Math.floor(a.phase / Math.PI)
    if (Math.abs(w.p.x - a.x) < 240 && !w.room) w.emit('foot', { x: a.x })
  }
  a.action = state
  a.mood = emotion
}
function overhear(w) {
  const p = w.people,
    prev = p.voice
  p.voice = null
  if (w.inside || w.line >= 0 || w.note || (w.cut && w.cut !== 'arrival'))
    return
  let distance = 158
  const offer = (a, phrase) => {
    const d = Math.abs(a.x - w.p.x)
    if (a.active && d < distance) {
      p.voice = { a, phrase }
      distance = d
    }
  }
  if (w.invasion > 0 || w.stage >= 7) {
    const list = w.stage >= 7 ? p.city : p.villagers
    if (w.invasion < 1 && w.stage < 7) return
    // Runners pass quickly: a shout stays with its speaker until it is read.
    if (prev && prev.until > w.time && prev.a.active) {
      if (Math.abs(prev.a.x - w.p.x) < 250) {
        p.voice = prev
        return
      }
    }
    const lines = w.stage === 9 ? pleas : cries
    for (const [i, a] of w.crowd.list.entries())
      offer(a, lines[(i + a.trip) % lines.length])
    if (w.stage < 8)
      for (let i = 0; i < list.length; i++) {
        const a = list[i]
        if (a.role === 'defend' || a.route === 'daily') continue
        offer(a, a.route === 'notice' ? ['Солнце…', 'The sun…'] : calls[i % 4])
      }
  } else {
    for (const [i, j, lines] of chats) {
      const beat = Math.floor((w.time + i) / 3.6) % 4
      const a = p.villagers[beat % 2 ? j : i]
      offer(
        a,
        i === 0 && p.dog.returned && beat === 0
          ? ['Нашёл! Спасибо, Флок!', 'You found it! Thanks, Flock!']
          : lines[beat],
      )
    }
  }
  if (p.voice) p.voice.until = w.time + 2.6
  if (p.voice && p.voice.phrase !== prev?.phrase && prev?.a !== p.voice.a)
    w.emit('murmur', { x: p.voice.a.x })
}
export function residents(w, dt) {
  const { villagers, city, dog, cast } = w.people,
    t = w.time,
    s = w.stage,
    u = w.elapsed
  for (const b of w.town.buildings) b.door = Math.max(0, b.door - 2 * dt)
  if (s < 7) {
    for (let i = 0; i < villagers.length; i++) local(w, villagers[i], i, dt)
    const target =
      w.invasion > 1
        ? 1710
        : dog.called
          ? villagers[0].x - 21
          : 180 + 35 * sin(t * 1.2)
    walk(dog, target, w.invasion > 1 ? 135 : 104, dt)
    dog.y = street(dog.x)
    dog.anim += dt * (dog.vx ? 17 : 3)
    if (dog.called && !dog.returned && !dog.vx) {
      dog.returned = true
      villagers[0].greet = 1.5
      w.emit('bark', dog)
    }
  }
  if (s >= 7) {
    if (w.p.x > 1030 || s > 7 || w.cityTime) w.cityTime = (w.cityTime || 0) + dt
    for (const [i, a] of city.entries()) {
      if (!a.active) continue
      a.vx = 0
      const defend = a.role === 'defend'
      if (!w.cityTime) {
        a.action = 'look'
        continue
      }
      const reached = w.cut === 'mages' && u >= w.breakTime
      if (defend && s >= 8) {
        a.active = false
        continue
      }
      a.action = walk(a, a.goal, defend ? 72 : 81 + i * 9, dt)
        ? 'run'
        : defend
          ? 'listen'
          : 'fear'
      if (defend) {
        a.face = -1
        if (w.cut === 'mages')
          a.action =
            u < 1
              ? 'point'
              : u < w.breakTime - 1.5
                ? 'cast'
                : u < w.breakTime - 0.6
                  ? 'surprise'
                  : 'hide'
        // Gone under the sole. Nobody fades away: the foot stays where it is.
        if (reached) a.active = false
      } else if (a.x >= a.goal - 1) {
        a.opacity = Math.max(0, (a.opacity ?? 1) - dt)
        if (!a.opacity) a.active = false
      }
      a.mood = defend && u < w.breakTime - 1.5 ? 'angry' : 'fear'
    }
  }
  overhear(w)
  const voice = w.people.voice?.a
  for (const a of s < 7 ? villagers : city) {
    if (!a.active) continue
    if (a === voice && a.route === 'daily' && !a.vx && a.job !== 'cast')
      a.action = 'talk'
    if (a.id === 'local5' && w.stage === 1 && w.line >= 0) {
      a.action = w.line === 1 ? 'listen' : 'talk'
      a.mood = w.line === 2 ? 'smile' : 'worry'
      a.face = -1
    }
    // Offscreen routes and contacts run at the physics rate, poses at 15 Hz.
    a.pending = (a.pending ?? 0) + dt
    if (a.age > 0 && Math.abs(a.x - w.p.x) > 500 && a.pending < 1 / 15) continue
    animate(a, a.action, a.mood, a.pending)
    a.pending = 0
  }
  for (const [name, a] of w.people.roles) {
    if (name === 'mother' || name === 'grandfather') {
      if (!w.inside) continue
    } else if (name === 'child') {
      if ((s !== 7 && !(s === 8 && a.rescued)) || !a.active) continue
    } else if (s < 8 || s > 9) continue
    a.speaking = w.speaker === name
    let state = 'idle',
      mood = 'neutral'
    if (name !== 'mother' && name !== 'apothecary') a.face = -1
    if (name === 'mother') {
      state = w.line >= 0 ? 'talk' : 'work'
      mood = 'smile'
    } else if (name === 'grandfather') {
      a.y = 230
      a.face = 1
      state = 'down'
      mood = 'pain'
    } else if (name === 'apothecary') {
      state = 'sit'
      mood = 'pain'
    } else if (name === 'daughter') {
      if (s === 8) {
        state = 'cry'
        mood = 'cry'
      }
      if (s === 9) {
        a.vx = (w.girl - a.x) / dt
        a.x = w.girl
        a.face = w.line >= 0 || w.cut ? 1 : a.vx ? Math.sign(a.vx) : w.p.face
        state =
          Math.abs(a.vx) > 120 ? 'run' : Math.abs(a.vx) > 2 ? 'walk' : 'fear'
        mood = 'fear'
      }
    } else {
      mood = 'worry'
      state = 'hide'
      if (a.rescued && !w.note) {
        if (walk(a, 2310, 152, dt)) state = 'run'
        else if (a.x - w.p.x > 370) a.active = false
        for (const [x, y, width] of w.walls) {
          const jump = (a.x - x + 38) / (width + 76)
          if (jump > 0 && jump < 1) {
            a.y = 288 - 54 * sin(Math.PI * jump)
            state = jump < 0.5 ? 'jump' : 'fall'
            break
          }
          a.y = 288
        }
      }
    }
    const cue = w.castCues?.[name]
    animate(a, cue?.[0] ?? state, cue?.[1] ?? mood, dt)
  }
}
export function crowds(ctx, w, ash) {
  const { c, images, rect, path, glow } = ctx,
    { villagers, city, dog, dropped } = w.people
  for (const a of ash ? city : villagers) {
    if (!a.active || Math.abs(a.x - w.cam - 320) > 386) continue
    c.save()
    c.globalAlpha = a.opacity ?? 1
    if (a.role === 'defend' && w.cut === 'mages') {
      const g = w.fleet.guards[2]
      const sole = g.y + (g.feet[1].ankle[1] + 19) * g.scale
      const k = Math.min(1, Math.max(0.1, (a.y - sole) / 48))
      if (w.elapsed > w.breakTime - 0.6 && k < 1) {
        c.translate(a.x, a.y)
        c.scale(1 + (1 - k) * 0.4, k)
        c.translate(-a.x, -a.y)
      }
    }
    drawActor(c, images, a, a.item)
    if (a.action === 'cast' && !ash) {
      for (let i = 0; i < 8; i++)
        glow(
          a.x + 15 + Math.sin(w.time + i) * 8,
          a.y - 10 - i * 6,
          9,
          '#87ff72b0',
        )
    }
    c.restore()
  }
  if (!ash) {
    for (const a of dropped) rect(a.x, a.y - 7, 14, 7, '#935134')
    const f = Math.sin(dog.anim),
      moving = !!dog.vx
    c.save()
    c.translate(dog.x, dog.y)
    c.scale(dog.face, 1)
    const bob = moving ? -Math.abs(f) * 2 : 0
    const coat = '#ae5931',
      shade = '#542732',
      sun = '#e59248',
      cream = '#ffdb9a'
    // Opposite pairs plant in sequence. The head and tail lag the shoulders.
    for (const side of [-1, 1]) {
      for (const pair of [-1, 1]) {
        const phase = dog.anim + (side === 1 ? 0 : Math.PI) + pair * 0.9
        const stride = moving ? Math.sin(phase) * 6 : side * 2
        const step = moving ? Math.max(0, Math.cos(phase)) * 4 : 0
        const x = pair * 7,
          paw = x + stride
        path(
          [
            [x, -10 + bob],
            [x + pair * 2 + stride * 0.34, -6 - step * 0.55],
            [paw, -2 - step],
            [paw + 2, -2 - step],
          ],
          side > 0 ? coat : shade,
          3,
        )
      }
    }
    c.translate(0, bob)
    path(
      [
        [-8, -10],
        [-14, -10 + 2 * f],
        [-19, -15 + 3 * f],
        [-21, -18 + f * 4],
      ],
      coat,
      4,
    )
    path(
      [
        [-18, -14 + 3 * f],
        [-21, -18 + f * 4],
      ],
      cream,
      3,
    )
    path(
      [
        [-12, -11],
        [-9, -16],
        [1, -15],
        [10, -18],
        [13, -11],
        [9, -6],
        [0, -8],
        [-9, -6],
      ],
      shade,
    )
    path(
      [
        [-11, -11],
        [-8, -15],
        [1, -14],
        [10, -17],
        [10, -9],
        [4, -8],
        [-4, -10],
        [-8, -7],
      ],
      coat,
    )
    path(
      [
        [-10, -12],
        [-8, -15],
        [1, -14],
        [4, -15],
        [6, -13],
        [-6, -13],
      ],
      sun,
    )
    path(
      [
        [6, -12],
        [12, -16],
        [13, -10],
        [10, -6],
      ],
      cream,
    )
    path(
      [
        [5, -15],
        [11, -11],
      ],
      '#b82535',
      2,
    )
    c.translate(10, -14)
    c.rotate((moving ? 0.16 : 0.08) * Math.cos(dog.anim - 0.9))
    path(
      [
        [-5, 0],
        [-4, -6],
        [-1, -8],
        [5, -7],
        [7, -3],
        [11, -1],
        [9, 3],
        [0, 3],
      ],
      coat,
    )
    path(
      [
        [-5, 4],
        [-7, -1],
        [-5, -7],
        [-1, -6],
        [-2, 1],
      ],
      shade,
    )
    path(
      [
        [5, -3],
        [11, -1],
        [9, 2],
        [3, 2],
      ],
      cream,
    )
    rect(9, -2, 3, 2, '#291922')
    rect(4, -5, 2, 2, '#261a26')
    if (!dog.returned)
      path(
        [
          [7, 2],
          [12, 6],
          [12 + f * 4, 10],
        ],
        '#cf3340',
        2,
      )
    c.restore()
  }
}
