import { ease } from './machines.js'
import { damage, splash, burst } from './weather.js'
const names = {
  flock: ['Флок', 'Flock'],
  mother: ['Мама', 'Mother'],
  grandfather: ['Дедушка', 'Grandfather'],
  apothecary: ['Аптекарь', 'Apothecary'],
  daughter: ['Девочка', 'Girl'],
  letter: ['Записка', 'Letter'],
}
const line = (speaker, pose, mood, ru, en) => [
  names[speaker][0] + ' • ' + ru,
  names[speaker][1] + ' • ' + en,
  speaker,
  pose,
  mood,
]
export const script = {
  0: [
    line(
      'letter',
      'listen',
      'worry',
      'Флок, дедушке снова нездоровится. Забери капли в аптеке. Целую. Мама.',
      'Flock, Grandfather is poorly again. Please collect his drops from the shop. Love, Mother.',
    ),
    line(
      'flock',
      'talk',
      'worry',
      'Ты весь запыхался. Дальше я сам.',
      'You’re out of breath. I’ll take it from here.',
    ),
  ],
  1: [
    line(
      'apothecary',
      'talk',
      'worry',
      'Уже бегу за пузырьком, а он у меня в руке. Вот ведь…',
      'I was about to fetch the bottle. Look, it’s in my hand already…',
    ),
    line(
      'flock',
      'talk',
      'worry',
      'Он опять не станет пить. В прошлый раз вылил в горшок с мятой.',
      'He won’t drink it. Last time he poured it into the mint pot.',
    ),
    line(
      'apothecary',
      'interact',
      'smile',
      'Скажи, что на этот раз я добавил мёд. А мяте хватит и воды.',
      'Tell him I added honey this time. Water will do for the mint.',
    ),
  ],
  3: [
    line(
      'mother',
      'wave',
      'smile',
      'Слышишь? Я же говорила, по этим шагам его за версту узнаешь.',
      'Hear that? I told you I’d know those footsteps a mile away.',
    ),
    line(
      'flock',
      'interact',
      'neutral',
      'Вот, мам. Осторожно, пробка плохо держится.',
      'Here, Mum. Careful, the cork is loose.',
    ),
    line(
      'grandfather',
      'bedTalk',
      'smile',
      'Если это опять для мяты, она уже выросла.',
      'If it’s for the mint again, it’s big enough already.',
    ),
    line(
      'flock',
      'talk',
      'smile',
      'А тут мёд. Мята мёд не любит.',
      'There’s honey in it. Mint doesn’t like honey.',
    ),
    line(
      'mother',
      'point',
      'smile',
      'Вон ведёрко у двери. Принесёшь воды с реки? Я пока поставлю чайник.',
      'The pail’s by the door. Bring some water from the river? I’ll put the kettle on.',
    ),
    line(
      'flock',
      'listen',
      'smile',
      'Только оставьте мне ложку мёда.',
      'Just save me a spoonful of honey.',
    ),
  ],
  6: [
    line(
      'flock',
      'talk',
      'fear',
      'Мама! Они спускают их прямо на крыши!',
      'Mum! They’re lowering them right onto the roofs!',
    ),
    line(
      'mother',
      'point',
      'worry',
      'Флок, с той стороны. Подхвати деда под руку.',
      'Flock, on the other side. Take his arm.',
    ),
    line(
      'flock',
      'interact',
      'worry',
      'Дедушка, вставай. Я держу.',
      'Grandfather, get up. I’ve got you.',
    ),
  ],
  8: [
    line(
      'daughter',
      'cry',
      'cry',
      'Папа, скажи ему. Он сильный, он поднимет.',
      'Tell him, Papa. He’s strong. He can lift it.',
    ),
    line(
      'flock',
      'work',
      'worry',
      'Подсунем доску вот сюда. На три… Раз, два…',
      'We’ll slip a board under here. On three… One, two…',
    ),
    line(
      'flock',
      'hurt',
      'pain',
      'Подождите. У меня просто рука соскользнула.',
      'Wait. My hand just slipped.',
    ),
    line(
      'apothecary',
      'talk',
      'pain',
      'Флок, хватит. Балка держит всю стену.',
      'Flock, stop. That beam holds up the whole wall.',
    ),
    line(
      'daughter',
      'talk',
      'worry',
      'Я подержу. Ты только вылезай.',
      'I’ll hold it up. You just come out.',
    ),
    line(
      'apothecary',
      'interact',
      'sad',
      'Маленькая моя… Вот так. Заправь волосы за ухо. Мне же тебя не видно.',
      'My little one… There. Tuck your hair behind your ear. Let me see you.',
    ),
    line(
      'daughter',
      'cry',
      'cry',
      'Не хочу на лодку. Я тут с тобой.',
      'I don’t want the boat. I’m staying here with you.',
    ),
    line(
      'apothecary',
      'point',
      'pain',
      'Флок. Пожалуйста. Уведи её, пока мост ещё цел.',
      'Flock. Please. Take her while the bridge still stands.',
    ),
    line(
      'flock',
      'interact',
      'sad',
      'Дай руку. Можешь сжать как хочешь сильно.',
      'Take my hand. Squeeze as hard as you like.',
    ),
  ],
  9: [
    line(
      'daughter',
      'point',
      'fear',
      'Стойте! Мы же здесь!',
      'Wait! We’re right here!',
    ),
    line(
      'flock',
      'talk',
      'fear',
      'Они нас не слышат. Смотри на меня.',
      'They can’t hear us. Look at me.',
    ),
    line('daughter', 'fear', 'worry', 'А если я отпущу?', 'What if I let go?'),
    line(
      'flock',
      'interact',
      'worry',
      'Тогда я буду держать за двоих.',
      'Then I’ll hold on for both of us.',
    ),
  ],
  10: [
    line(
      'flock',
      'talk',
      'worry',
      'Я вылез! Ты где?',
      'I’m out! Where are you?',
    ),
    line(
      'flock',
      'point',
      'fear',
      'Я здесь! Слышишь меня?',
      'I’m here! Can you hear me?',
    ),
  ],
}
export const durations = {
  letter: 5,
  welcome: 3.5,
  arrival: 12,
  crush: 28,
  mages: 15,
  farewell: 5,
  river: 16,
  end: 22,
  caught: 1.2,
}
export const markers = { crush: 6, mages: 10, arrival: 8, river: 6 }
const captions = {
  letter: [[1, 3, 'Ты от мамы?', 'Did Mother send you?']],
  welcome: [[0.65, 3.3, 'Мама? Я дома.', 'Mum? I’m home.']],
  arrival: [
    [1.6, 4.1, 'Что это гудит?..', 'What’s that humming?'],
    [5.5, 8, 'Ордград…', 'Ordgrad…'],
    [9.2, 11.8, 'Наш дом!', 'Our house!'],
  ],
  crush: [
    [
      0.5,
      3,
      'Ещё шажок. Вот так, дедушка…',
      'One more step. That’s it, Grandfather…',
    ],
    [12.3, 14.4, 'Мам?..', 'Mum?..'],
    [
      16.5,
      19,
      'Я сейчас. Сейчас я уберу…',
      'Just a moment. I’ll get this off…',
    ],
    [19.5, 22, 'Слышишь шаги? Это я.', 'Hear the footsteps? It’s me.'],
    [
      24.4,
      27.7,
      'Мама и дедушка погибли.',
      'Mother and Grandfather were gone.',
    ],
  ],
  mages: [
    [
      0.3,
      2.8,
      'К воротам! Уведите детей!',
      'To the gates! Get the children out!',
    ],
    [3, 5.2, 'Корни слышат нас. Вместе!', 'The roots hear us. Together!'],
    [8, 9.9, 'Держите!', 'Hold!'],
    [12, 14.6, 'Никто из чародеев не уцелел.', 'None of the mages survived.'],
  ],
  farewell: [[1.7, 4.2, 'Папа…', 'Papa…']],
  river: [
    [0.4, 3, 'Он поворачивается сюда.', 'It’s turning this way.'],
    [11.7, 15.6, 'Флок всплыл один.', 'Flock surfaced alone.'],
  ],
  end: [
    [2.2, 6, 'Флок зовёт девочку по имени.', 'Flock calls the girl by name.'],
    [8, 10.8, 'Ответь…', 'Please answer…'],
  ],
}
export function caption(w, lang) {
  return (
    captions[w.cut]?.find(
      ([start, end]) => w.elapsed >= start && w.elapsed < end,
    )?.[lang + 2] ?? ''
  )
}
export function events(w, last, dt) {
  const { elapsed: u, cut } = w
  const crossed = (n) => last < n && n <= u
  if (cut === 'crush') {
    if (crossed(3.6)) {
      damage(w, 1280, 1)
      w.emit('rumble')
    }
    if (crossed(6)) {
      damage(w, 1280, 2)
      w.fx.shock = 2
    }
    if (crossed(8.4)) w.emit('ring')
  }
  if (cut === 'mages') {
    if (crossed(3)) w.emit('roots')
    if (crossed(10)) {
      burst(w, 1510, 226, 'beam', 19)
      w.fx.shock = 1.4
      damage(w, 1610, 2)
    }
  }
  if (cut === 'river') {
    if (crossed(6) || crossed(11)) splash(w, crossed(6) ? w.p.x : 2440)
  }
  if (cut === 'arrival' && crossed(2.4)) w.emit('flock')
  if (cut === 'letter' && crossed(2)) w.emit('flock')
  if (crossed(markers[cut]) && cut !== 'river') w.emit('impact')
}
const pair = (a, b) => [a, b]
export function performanceCues(w) {
  const { stage: s, p, cut, elapsed: u, line: n } = w
  const cast = w.people.cast
  const current = script[s]?.[n]
  w.direction = null
  w.castCues = {}
  w.speaker = current?.[2]
  p.speaking = w.speaker === 'flock'
  if (w.note && w.activity)
    w.direction = pair(
      w.activity === 'whistle'
        ? 'wave'
        : w.activity === 'branch'
          ? 'interact'
          : 'point',
      w.activity === 'rescue' ? 'fear' : 'smile',
    )
  w.inside =
    w.room || (s === 6 && (n >= 0 || (cut === 'crush' && (u < 3.4 || u >= 7))))
  w.actorX = w.inside && !w.room ? 294 : p.x
  w.actorY = p.y
  w.item = s === 2 ? 'jar' : s === 5 ? 'bucket' : null
  const mother = cast.mother,
    daughter = cast.daughter,
    father = cast.apothecary
  if (w.inside) {
    mother.face = p.x > mother.x && s !== 6 ? 1 : -1
    w.castCues.mother = s === 6 ? pair('fear', 'fear') : pair('listen', 'smile')
    if (s === 4) w.castCues.mother = pair('work', 'neutral')
  }
  if (current) {
    const [, , who, gesture, mood] = current
    w.direction =
      who === 'flock'
        ? pair(gesture, mood)
        : pair('listen', s >= 6 ? 'worry' : s === 0 ? 'worry' : 'neutral')
    if (s === 0) w.item = 'letter'
    if (s === 3 && n <= 1) w.item = 'jar'
    if (s === 3 && n === 1) w.castCues.mother = pair('interact', 'smile')
    if (s === 3 && n === 2) w.castCues.mother = pair('listen', 'smile')
    if (s === 6 && n > 0) w.castCues.grandfather = pair('bedTalk', 'pain')
    if (s === 6) w.actorX = 294 + n * 20
    if (s === 8) {
      w.actorX = 1856 + (n === 1 ? 17 : 0)
      daughter.x = n === 5 ? 1926 : 1943
      father.face = n === 5 ? 1 : -1
      w.castCues.daughter = pair('listen', 'worry')
      w.castCues.apothecary = pair('sit', 'pain')
    }
    if (s === 9) {
      daughter.face = 1
      p.face = n === 0 ? 1 : -1
    }
    if (who !== 'flock' && who !== 'letter')
      w.castCues[who] = pair(gesture, mood)
  }
  if (cut === 'letter') {
    w.direction =
      u < 1
        ? pair('look', 'neutral')
        : u < 3
          ? pair('surprise', 'surprise')
          : pair('interact', 'smile')
    if (u >= 3.6) w.item = 'letter'
  }
  if (cut === 'welcome') {
    w.actorX = 86 + 30 * ease(u / 3)
    w.direction = pair('walk', 'smile')
    p.vx = u < 3 ? 33 : 0
    w.castCues.mother = pair('wave', 'smile')
  }
  if (cut === 'arrival') {
    w.direction =
      u < 1
        ? pair('interact', 'neutral')
        : u < 3
          ? pair('look', 'surprise')
          : u < 6
            ? pair('surprise', 'worry')
            : pair('fear', 'fear')
    if (u > 3) p.face = -1
  }
  if (cut === 'crush') {
    w.item = null
    w.castCues.mother = pair('interact', 'worry')
    mother.face = 1
    mother.x = 364 + 32 * ease(u / 3)
    p.face = 1
    if (u < 3.4) {
      w.castCues.grandfather = pair('bedTalk', 'worry')
      w.actorX = 332 + 38 * ease(u / 3)
      w.direction = pair('interact', 'fear')
    } else if (u < 7) w.direction = pair('fear', 'fear')
    else {
      w.castCues.mother = pair('down', 'pain')
      mother.y = 286
      mother.x = 419
      w.actorX = 215 + 136 * ease((u - 14) / 4)
      p.vx = u >= 14 && u < 18 ? 42 : 0
      w.direction =
        u < 10.6
          ? pair('down', 'pain')
          : u < 12.1
            ? pair('hurt', 'pain')
            : u < 14
              ? pair('look', 'worry')
              : u < 18
                ? pair('walk', 'worry')
                : u < 19.3
                  ? pair('interact', 'fear')
                  : u < 22
                    ? pair('grieve', 'sad')
                    : pair('cry', 'cry')
    }
  }
  if (cut === 'mages') {
    p.face = -1
    w.direction =
      u < 4
        ? pair('look', 'worry')
        : u < 10
          ? pair('surprise', 'fear')
          : pair('hide', 'pain')
  }
  if (cut === 'farewell') {
    w.actorX = 1856 + 27 * ease(u / 4)
    daughter.x = 1940 - 36 * ease((u - 2) / 3)
    w.direction = pair('interact', 'sad')
    w.castCues.daughter = pair(u < 2 ? 'cry' : 'walk', 'cry')
    daughter.vx = u > 2 ? -23 : 0
    father.face = 1
    w.castCues.apothecary = pair(u < 2 ? 'interact' : 'sit', 'pain')
  }
  if (cut === 'river') {
    p.face = u < 4 ? -1 : 1
    const swim = ease((u - 6) / 1.1),
      out = ease((u - 11) / 3.8)
    w.actorY = 288 + 59 * (swim - out)
    w.actorX = p.x + (2490 - p.x) * out
    w.direction =
      u < 4
        ? pair('interact', 'worry')
        : u < 6
          ? pair('fear', 'fear')
          : u < 14
            ? pair('swim', 'pain')
            : pair('exhausted', 'fear')
    w.girl = p.x - 23 + ease((u - 6) / 3) * 15
    daughter.y = 288 + 120 * ease((u - 6) / 2)
    w.castCues.daughter = pair(u < 6 ? 'fear' : 'swim', 'fear')
  }
  if (cut === 'end') {
    p.face = -1
    w.direction =
      u < 2
        ? pair('exhausted', 'worry')
        : u < 5
          ? pair('talk', 'fear')
          : u < 10
            ? pair('cry', 'cry')
            : pair('grieve', 'sad')
  }
}
