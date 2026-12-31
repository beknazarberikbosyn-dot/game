import { caption } from './story.js'
import {
  World,
  actions,
  tick,
  stages,
  script,
  settings,
  read,
  valid,
  snapshot,
} from './world.js'
import { Customs } from './customs.js'
import { rail } from './rail.js'
import { renderer, loadArt, images } from './render.js'
import { Audio as Sound } from './audio.js'

const $ = (selector) => document.querySelector(selector)
const menu = $('#menu'),
  panel = $('#panel'),
  canvas = $('canvas'),
  hud = $('#hud'),
  touch = $('#touch')
const prefs = settings(),
  sound = new Sound(prefs),
  drawWorld = renderer(canvas)
function draw(world) {
  if (world instanceof Customs) rail(canvas, world, images, prefs.lang)
  else drawWorld(world)
}
function combatKeys() {
  const available = [...'QRFTYUIOPZXV']
    .map((k) => 'Key' + k)
    .filter((k) => !Object.values(prefs.keys).includes(k))
  return { root: available[0], vine: available[1] }
}
function finish() {
  if (w.stage === 11) play(12, true)
  else show('home')
}
let mode = 'boot',
  w,
  save = read('save'),
  held = {},
  pressed = {},
  binding = '',
  previous = 'home',
  active = 0,
  busy = false
let clock = 0,
  acc = 0,
  noticeTimer
const tr = (ru, en) => (prefs.lang ? en : ru)
const text = (el, str) => {
  if (el.textContent !== str) el.textContent = str
}
function notice(str) {
  clearTimeout(noticeTimer)
  text($('output'), str)
  noticeTimer = setTimeout(() => text($('output'), ''), 2300)
}
function persist(key, data) {
  try {
    localStorage.setItem('GAME.' + key, JSON.stringify(data))
  } catch {
    notice(tr('Сохранение недоступно', 'Storage unavailable'))
  }
}
function apply() {
  const res = prefs.res
  canvas.width = 640 * res
  canvas.height = 360 * res
  document.documentElement.style.setProperty('--scale', prefs.scale)
  document.documentElement.lang = tr('ru', 'en')
  sound.level()
  if (w) draw(w)
  $('#pause').setAttribute('aria-label', tr('Пауза', 'Pause'))
}
function updatePrefs() {
  persist('prefs', prefs)
  apply()
}
function gameEvent(id, data) {
  if (id === 'save') {
    save = data
    persist('save', save)
  } else sound.event(id, data)
}
function release() {
  held = {}
  pressed = {}
}
function play(stage, reset = false) {
  if (reset) {
    w =
      stage >= 12 ? new Customs(stage, gameEvent) : new World(stage, gameEvent)
    gameEvent('save', snapshot(stage))
  }
  release()
  mode = 'play'
  menu.hidden = true
  hud.hidden = touch.hidden = false
  canvas.classList.toggle('enter', reset)
  if (reset)
    canvas.addEventListener(
      'animationend',
      () => canvas.classList.remove('enter'),
      { once: true },
    )
  clock = performance.now()
  acc = 0
  draw(w)
  status()
}
function turn(callback) {
  if (busy) return
  busy = true
  sound.event('page')
  const el = $('#turn')
  el.innerHTML = '<i></i><i></i><i></i>'
  panel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320 })
  setTimeout(() => {
    callback()
    busy = false
  }, 350)
  setTimeout(() => el.replaceChildren(), 830)
}
const svg = (path, box = '0 0 24 24') =>
  `<svg viewBox="${box}" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`
const corner = svg(
  'M0 72V0H72 M5 50V5H50 M1 19L19 1 M6 28Q34 32 32 12Q20 8 20 20Q8 20 12 32Q32 34 28 6 M7 7L16 10L10 16Z M4 57L8 52L4 47L0 52Z M57 4L52 8L47 4L52 0Z',
  '0 0 74 74',
)
$('#frame').innerHTML = corner.repeat(4)
$('.motes').innerHTML = Array.from(
  { length: 62 },
  () =>
    `<i style="left:${Math.random() * 100}%;top:${Math.random() * 108}%;animation-delay:-${Math.random() * 10}s"></i>`,
).join('')
const ornament = svg(
  'M1 14H122L139 5L156 14L139 23L122 14 M96 14L109 9L122 14L109 19Z M279 14H156 M156 14L169 9L182 14L169 19Z M139 1L147 14L139 27L131 14Z M7 11L12 14L7 17L2 14Z M273 11L268 14L273 17L278 14Z',
  '0 0 280 28',
)
const title = () => `<h1>GAME</h1><div class="orn">${ornament}</div>`
const glyphs = [
  'M8 13L12 8L14 2L16 7L21 5L19 12L20 17L16 15L15 21L11 17L6 16L2 13L6 13L10 10 M11 12L13 11 M9 16L13 15',
  'M2 15Q8 17 9 13L4 4L12 8L16 3L16 10Q20 8 22 12L19 13Q16 19 11 18L5 21L7 17Z M9 13L14 11',
  'M6 20Q19 23 19 15Q19 11 12 10Q6 9 10 6L15 7L19 4Q8 0 6 6Q4 12 12 13Q21 16 6 20Z M18 6L22 8',
  'M5 11H19V21H5Z M8 11V7A4 4 0 0 1 16 7V11 M12 14V18',
]
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    notice(tr('Полный экран недоступен', 'Fullscreen unavailable'))
  }
}
function utilities() {
  const soundLabel = tr('Звук', 'Audio'),
    fullLabel = tr('Полный экран', 'Fullscreen')
  $('#utils').innerHTML =
    `<button title="${soundLabel}" aria-label="${soundLabel}" aria-pressed="${!prefs.muted}">${svg('M3 9H7L13 4V20L7 15H3Z ' + (prefs.muted ? 'M16 9L22 15M22 9L16 15' : 'M16 8Q20 12 16 16M19 5Q26 12 19 19'))}</button>
 <button title="${fullLabel}" aria-label="${fullLabel}">${svg('M4 10V4H10M14 4H20V10M20 14V20H14M10 20H4V14')}</button>`
  $('#utils button').onclick = () => {
    prefs.muted = !prefs.muted
    updatePrefs()
    utilities()
  }
  $('#utils button:last-child').onclick = fullscreen
}
function button(label, fn, cls = 'back', parent = panel) {
  const b = document.createElement('button')
  b.className = cls
  b.innerHTML = label
  b.disabled = !fn
  if (fn)
    b.onclick = () => {
      if (!busy) {
        sound.event('use')
        fn()
      }
    }
  parent.append(b)
  return b
}
function choices(rows) {
  const nav = document.createElement('nav')
  panel.append(nav)
  rows.forEach(([label, fn], i) => {
    button(label, fn, 'choice', nav).style.setProperty(
      '--delay',
      (mode === 'home' ? 0.46 : 0) + i * 0.06 + 's',
    )
  })
}
function select(i) {
  const items = [...panel.querySelectorAll('.choice:enabled,.book')]
  if (!items.length) return
  active = (i + items.length) % items.length
  items.forEach((b, j) => b.classList.toggle('on', active === j))
  if (mode === 'books')
    text(
      $('#description'),
      [
        tr(
          'Письмо матери зовёт Флока из леса домой.',
          'A letter from Mother calls Flock home from the woods.',
        ),
        tr('Скоро', 'Coming soon'),
        tr('Скоро', 'Coming soon'),
        tr('Завершите первые три книги', 'Complete the first three books'),
      ][active],
    )
}
function books() {
  panel.innerHTML =
    '<h2>' +
    tr('Выбор книги', 'Choose a book') +
    '</h2><div class="books"></div><p id="description"></p>'
  const labels = [
    tr('Волк', 'Wolf'),
    tr('Голубь', 'Dove'),
    tr('Змей', 'Serpent'),
    '—',
  ]
  labels.forEach((name, i) => {
    const roman = ['I', 'II', 'III', 'IV'][i]
    const b = button(
      `<small>${roman}</small>${svg(glyphs[i])}<span>${name}</span><small>${i === 3 ? '◆' : i ? tr('Скоро', 'Soon') : tr('Открыть', 'Open')}</small>`,
      () => {
        select(i)
        if (i) {
          b.classList.add('shake')
          setTimeout(() => b.classList.remove('shake'), 320)
        } else if (valid(save)) show('confirm')
        else turn(() => play(0, true))
      },
      'book' + (i ? ' lock' : ''),
      $('#panel .books'),
    )
    b.style.setProperty(
      '--leather',
      ['#913834', '#355371', '#266055', '#443941'][i],
    )
    b.style.setProperty('--delay', 0.1 * i + 's')
  })
}
const keyLabel = (k) =>
  k
    .replace('Key', '')
    .replace('Digit', '')
    .replace('ShiftLeft', 'Shift')
    .replace('ShiftRight', 'RShift')
function options() {
  panel.innerHTML =
    '<h2>' + tr('Настройки', 'Settings') + '</h2><div class="settings"></div>'
  const form = $('#panel .settings')
  for (const [k, label, list] of [
    ['master', tr('Общая громкость', 'Master')],
    ['music', tr('Музыка', 'Music')],
    ['fx', tr('Эффекты', 'Effects')],
    [
      'res',
      tr('Разрешение', 'Resolution'),
      ['640 × 360', '1280 × 720', '1920 × 1080'],
    ],
    ['scale', tr('Масштаб текста', 'Text scale'), ['90%', '100%', '110%']],
    ['lang', tr('Язык', 'Language'), ['Русский', 'English']],
  ]) {
    const row = document.createElement('label')
    row.textContent = label
    const el = document.createElement(list ? 'select' : 'input')
    row.append(el)
    form.append(row)
    if (list) {
      const values = { res: [1, 2, 3], scale: [0.9, 1, 1.1], lang: [0, 1] }[k]
      list.forEach((name, i) => el.add(new Option(name, values[i])))
    } else el.type = 'range'
    el.value = prefs[k]
    el.oninput = () => {
      prefs[k] = Number(el.value)
      updatePrefs()
      if (k === 'lang') show('settings')
    }
  }
  button(tr('Полный экран  ⛶', 'Fullscreen  ⛶'), fullscreen, 'bind', form)
  const bindings = document.createElement('div')
  bindings.className = 'bindings'
  form.append(bindings)
  actions.forEach((k, i) => {
    const name = tr(
      [
        'Влево',
        'Вправо',
        'Прыжок',
        'Бег',
        'Присесть',
        'Действие',
        'Вверх',
        'Вниз',
      ][i],
      ['Left', 'Right', 'Jump', 'Run', 'Crouch', 'Interact', 'Up', 'Down'][i],
    )
    button(
      name + '<b>' + keyLabel(prefs.keys[k]) + '</b>',
      () => {
        binding = k
        notice(
          tr(
            'Нажмите букву, цифру, Shift или пробел',
            'Press a letter, digit, Shift or Space',
          ),
        )
      },
      'bind',
      bindings,
    )
  })
}
function back() {
  if (mode === 'play') show(w.finished ? 'home' : 'paused')
  else if (mode === 'paused') play()
  else if (mode === 'confirm') show('books')
  else if (mode === 'settings') show(previous)
  else show('home')
}
function show(next) {
  if (next === 'settings' && mode !== 'settings') previous = mode
  mode = next
  binding = ''
  release()
  hud.hidden = touch.hidden = true
  menu.hidden = false
  menu.className = next
  panel.replaceChildren()
  $('#utils').hidden = next !== 'home'
  const home = () => show('home')
  const go = () => turn(() => show('books'))
  if (next === 'home') {
    panel.innerHTML = title()
    utilities()
    choices([
      [tr('Новая игра', 'New game'), go],
      [
        tr('Продолжить', 'Continue'),
        valid(save) ? () => turn(() => play(save.stage, true)) : null,
      ],
      [tr('Настройки', 'Settings'), () => show('settings')],
      [tr('Авторы', 'Credits'), () => show('credits')],
      [tr('Выход', 'Exit'), () => show('closed')],
    ])
  } else if (next === 'paused') {
    panel.innerHTML = '<h2>' + tr('Пауза', 'Paused') + '</h2>'
    choices([
      [tr('Продолжить', 'Resume'), () => play()],
      [tr('Настройки', 'Settings'), () => show('settings')],
      [tr('Главное меню', 'Main menu'), home],
    ])
  } else if (next === 'confirm') {
    panel.innerHTML =
      '<h2>' + tr('Заменить сохранение?', 'Replace save?') + '</h2>'
    choices([
      [tr('Назад', 'Back'), back],
      [tr('Начать заново', 'Start over'), () => turn(() => play(0, true))],
    ])
  } else if (next === 'closed') {
    panel.innerHTML = title()
    choices([[tr('Открыть хронику', 'Open chronicle'), home]])
  } else {
    if (next === 'books') books()
    if (next === 'settings') options()
    if (next === 'credits')
      panel.innerHTML =
        '<h2>' +
        tr('Авторы', 'Credits') +
        '</h2><p>' +
        tr('Замысел и сюжет', 'Concept & story') +
        ' · beknazarberikbosyn-dot<br>' +
        tr(
          'Программирование, пиксельная графика и звук',
          'Code, pixel art & audio',
        ) +
        ' · Codex</p>'
    button(tr('Назад', 'Back'), back)
  }
  panel.querySelectorAll('.choice:enabled,.book').forEach((b, i) => {
    b.onmouseenter = b.onfocus = () => select(i)
  })
  select(0)
}
const aliases = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowDown: 'south',
  Enter: 'use',
  ArrowUp: 'north',
}
function resolveKey(code) {
  const keys = { ...prefs.keys, ...combatKeys() }
  return aliases[code] || Object.keys(keys).find((k) => keys[k] === code)
}
function input(k, down) {
  if (down && !held[k]) pressed[k] = true
  held[k] = down
}
window.addEventListener('pointerdown', () => sound.unlock())
window.addEventListener('keydown', (e) => {
  if (busy || mode === 'boot' || e.ctrlKey || e.metaKey || e.altKey) return
  sound.unlock()
  const code = e.code
  if (binding) {
    e.preventDefault()
    if (code === 'Escape') {
      binding = ''
      text($('output'), '')
      return
    }
    if (!/^Key[A-Z]$|^Digit\d$|^Shift(Left|Right)$|^Space$/.test(code)) return
    const old = actions.find((k) => prefs.keys[k] === code)
    if (old) prefs.keys[old] = prefs.keys[binding]
    prefs.keys[binding] = code
    updatePrefs()
    text($('output'), '')
    show('settings')
    return
  }
  if (e.repeat) return
  if (code === 'Escape') {
    back()
    return
  }
  if (mode !== 'play') {
    if (mode === 'settings') return
    if (code.startsWith('Arrow')) {
      e.preventDefault()
      select(active + (['ArrowUp', 'ArrowLeft'].includes(code) ? -1 : 1))
      panel.querySelector('.on')?.focus({ preventScroll: true })
    } else if (
      code === 'Enter' &&
      (e.target.tagName !== 'BUTTON' || e.target.matches('.choice,.book'))
    ) {
      e.preventDefault()
      panel.querySelector('.on,.back')?.click()
    }
    return
  }
  if (w.finished) {
    if (code === 'Enter' || code === prefs.keys.use) finish()
    return
  }
  const k = resolveKey(code)
  if (k) {
    e.preventDefault()
    input(k, true)
  }
})
window.addEventListener('keyup', (e) => {
  const k = resolveKey(e.code)
  if (k) input(k, false)
})
window.addEventListener('blur', () => {
  release()
  if (mode === 'play' && !w.finished) show('paused')
})
document.addEventListener('visibilitychange', () => sound.hold(document.hidden))
$('#pause').onclick = back
for (const el of touch.children) {
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId)
    if (w.finished) finish()
    else input(el.dataset.key, true)
  }
  el.onlostpointercapture = () => input(el.dataset.key, false)
}
function status() {
  const { stage: s, line, cut, elapsed: u, ai } = w
  const key = (k) => keyLabel(prefs.keys[k] || combatKeys()[k])
  const fighting = s === 13
  touch.classList.toggle('combat', fighting)
  if (w instanceof Customs) {
    hud.classList.remove('title')
    text($('#voice'), '')
    const keys = ['use', 'run', 'root', 'vine']
    for (const el of touch.children) {
      if (keys.includes(el.dataset.key)) text(el, key(el.dataset.key))
    }
    const stats =
      '♥ ' +
      w.hp +
      ' / 8    ◆ ' +
      w.kills +
      ' / 15    ' +
      (w.magic ? Math.ceil(w.magic) + 's' : tr('Чары готовы', 'Magic ready'))
    text(
      $('#goal'),
      fighting
        ? stats +
            '\n' +
            keys
              .map(
                (k, i) =>
                  key(k) +
                  ' ' +
                  tr(
                    ['кулак', 'нога', 'корни', 'шипы'][i],
                    ['punch', 'kick', 'roots', 'thorns'][i],
                  ),
              )
              .join('   ')
        : s === 12 && w.time >= 4
          ? key('use') + tr('  Пропустить', '  Skip')
          : '',
    )
    text($('#subtitle'), w.message(prefs.lang, key))
    text(
      $('#prompt'),
      w.finished
        ? tr('В главное меню', 'Main menu') + '  [' + key('use') + ']'
        : fighting && w.kills >= 6 && !w.counter && !w.crossing && w.hp
          ? w.atDoor
            ? '[' +
              key('north') +
              '] ' +
              (w.inside
                ? tr('Выйти на перрон', 'Step outside')
                : tr('Войти в вагон', 'Board train'))
            : (w.inside ? tr('Выход', 'Exit') : tr('Вагон', 'Train')) +
              (w.p.x > 420 ? ' ←' : ' →')
          : '',
    )
    return
  }
  text(touch.children[3], '»')
  text(touch.children[4], '✦')
  let goal = stages[s][2 + prefs.lang],
    sub = w.note?.[prefs.lang] || script[s]?.[line]?.[prefs.lang] || '',
    prompt = ''
  if (s !== 6 && w.p.x > stages[s][1] + 44) goal = goal.replace('→', '') + '  ←'
  if (s === 0)
    goal +=
      '\n' +
      tr(
        'Флок, 11 лет  ·  19 лет назад',
        'Flock, age 11  ·  19 years earlier',
      ) +
      '   ·   ' +
      key('left') +
      ' / ' +
      key('right') +
      ' / ' +
      key('north') +
      ' / ' +
      key('south') +
      '   ' +
      key('run') +
      ' ' +
      tr('бег', 'run')
  if (s === 1) goal += '  ·  ' + key('jump')
  if (s === 7) {
    goal +=
      '\n' +
      key('down') +
      tr(' — за укрытие. В луче замри.', ' — take cover. Freeze in the light.')
    if (ai.hidden) goal += '  ◆ ' + tr('Скрыт', 'Hidden')
    else if (ai.state === 'alarm') goal += '  ⚠ ' + tr('Спрячься!', 'Hide!')
    else if (ai.heat > 0) goal += '  ' + Math.ceil(ai.heat * 100) + '%'
  }
  if (sub) sub += '   [' + key('use') + ']'
  else if (w.near || w.extra)
    prompt =
      '[ ' +
      key('use') +
      ' ]   ' +
      (w.near
        ? tr(
            [
              'Позвать голубя',
              'Попросить капли',
              'Войти',
              'Передать лекарство',
              'Выйти',
              'Набрать воды',
              'Позвать семью',
              'К воротам',
              'Поднять балку',
              'К лодке',
              'Позвать девочку',
            ][s],
            [
              'Call pigeon',
              'Ask for medicine',
              'Enter',
              'Give medicine',
              'Leave',
              'Fetch water',
              'Call out',
              'To the gates',
              'Lift the beam',
              'To the boat',
              'Call the girl',
            ][s],
          )
        : (w.extra?.[3 + prefs.lang] ?? tr('Осмотреть', 'Inspect')))
  if (cut || s === 11) {
    goal = prompt = ''
    sub = caption(w, prefs.lang)
    if ((cut === 'end' && u >= 17) || s === 11)
      sub = tr('КНИГА I   ·   ВОЛК', 'BOOK I   ·   WOLF')
    if (w.finished)
      prompt =
        tr('Девятнадцать лет спустя', 'Nineteen years later') +
        '   [' +
        key('use') +
        ']'
  }
  hud.classList.toggle('title', s === 11 || (cut === 'end' && u >= 17))
  const voice = w.people.voice,
    bubble = $('#voice')
  text(bubble, voice && !sub && !cut ? voice.phrase[prefs.lang] : '')
  if (voice) {
    bubble.style.left =
      Math.max(19, Math.min(81, (voice.a.x - w.cam) / 6.4)) + '%'
    bubble.style.bottom = (360 - voice.a.y + voice.a.height + 15) / 3.6 + '%'
  }
  text($('#goal'), sub ? '' : goal)
  text($('#prompt'), prompt)
  text($('#subtitle'), sub)
}
function loop(now) {
  if (mode === 'play') {
    acc += Math.min(0.1, (now - clock) / 1000)
    while (acc >= tick) {
      w.update(tick, held, pressed)
      pressed = {}
      acc -= tick
    }
    status()
    draw(w)
  }
  sound.update(mode, w)
  clock = now
  requestAnimationFrame(loop)
}
apply()
loadArt()
  .then(() => {
    show('home')
    requestAnimationFrame(loop)
  })
  .catch((err) => {
    text($('output'), tr('Ошибка загрузки графики', 'Artwork failed to load'))
    console.error(err)
  })
