import test from 'node:test'
import assert from 'node:assert/strict'
import { World, tick } from '../src/world.js'
test('residents keep their routines offscreen, then evacuate to specific destinations', () => {
  const w = new World(5, () => {})
  const { villagers, dropped } = w.people
  const simulate = (n) => {
    for (let i = 0; i < n * 120; i++) w.update(tick, {}, {})
  }
  simulate(2)
  assert.ok(villagers[0].x !== villagers[0].home)
  assert.ok(new Set(villagers.map((a) => a.type)).size >= 10)
  assert.ok(w.people.voice)
  w.cinematic('arrival')
  simulate(2)
  assert.ok(villagers.some((a) => a.route === 'notice'))
  simulate(8)
  assert.ok(dropped.length)
  for (const a of villagers) {
    assert.ok(!a.active)
    assert.ok(Math.abs(a.refuge - a.x) < 1)
  }
})
import { damage, burst, weatherStep } from '../src/weather.js'
test('house cracks then collapses, fragments rebound and return to the bounded pool', () => {
  const w = new World(6, () => {})
  const house = w.town.buildings.find((b) => b.x === 1280)
  damage(w, 1280, 1)
  assert.equal(house.damage, 1)
  damage(w, 1280, 2)
  damage(w, 1280, 1)
  assert.equal(house.damage, 2)
  burst(w, 1280, 200, 'beam', 400)
  assert.equal(w.fx.particles.length, 200)
  for (let i = 0; i < 800; i++) {
    weatherStep(w, tick)
    assert.ok(w.fx.particles.every((a) => a.state !== 'beam' || a.y <= 288))
  }
  assert.ok(w.fx.particles.every((a) => !a.active))
})
test('the aftermath returns to the broken room before grief and the city', () => {
  const w = new World(6, () => {})
  w.cinematic('crush')
  const poses = []
  for (let i = 0; i < 27 * 120; i++) {
    w.update(tick, {}, {})
    if (w.elapsed > 9) assert.ok(w.inside)
    if (i % 120 === 0) poses.push(w.p.state)
  }
  assert.deepEqual(
    [...new Set(poses.slice(9))],
    ['down', 'hurt', 'look', 'walk', 'interact', 'grieve', 'cry'],
  )
})

test('village detours and the rescue animate independently of progression', () => {
  for (const [stage, x, activity] of [
    [0, 150, 'whistle'],
    [2, 1120, 'branch'],
    [7, 850, 'rescue'],
  ]) {
    const w = new World(stage, () => {})
    w.p.x = x
    w.interact()
    assert.equal(w.activity, activity)
    w.interact()
    for (let i = 0; i < 360; i++) w.update(tick, {}, {})
    assert.equal(w.stage, stage)
    if (!stage) assert.ok(w.people.dog.returned)
    if (stage === 2) assert.ok(w.town.sprout)
    if (stage === 7) assert.ok(w.people.cast.child.x > 1200)
  }
})

test('Grandfather raises his head to speak and stays in bed', () => {
  const w = new World(3, () => {})
  w.p.x = 318
  for (let i = 0; i < 4; i++) {
    w.interact()
    for (let j = 0; j < 100; j++) w.update(tick, {}, {})
    const g = w.people.cast.grandfather
    assert.ok(g.pose.back < -1.25)
    assert.equal(g.speaking, i === 2)
  }
})
