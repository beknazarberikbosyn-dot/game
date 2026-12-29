import test from 'node:test'
import assert from 'node:assert/strict'
import { Customs } from '../src/customs.js'
import { tick, valid } from '../src/world.js'
function advance(w, seconds, keys = {}) {
  for (let i = 0; i < seconds * 120; i++) w.update(tick, keys, i ? {} : keys)
}
function tutorial(w) {
  for (const [i, keys] of [
    ['use'],
    ['run'],
    ['jump', 'use'],
    ['down', 'use'],
    ['root'],
    ['vine', 'use'],
  ].entries()) {
    assert.equal(w.lesson, i)
    const time = w.time
    advance(w, 2, { left: true })
    assert.equal(w.time, time)
    for (const k of keys) advance(w, 0.05, { [k]: true })
    advance(w, 2.5)
    assert.equal(w.kills, i + 1)
  }
}
test('train stops after four seconds, tutorials freeze, defeat allows retry, all 15 lead to blackout', () => {
  const saves = []
  const w = new Customs(12, (id, data) => {
    if (id === 'save') {
      assert.ok(valid(data))
      saves.push(data.stage)
    }
  })
  advance(w, 3.99)
  assert.equal(w.beat, 0)
  advance(w, 0.03)
  assert.equal(w.beat, 1)
  advance(w, 45.1)
  tutorial(w)
  advance(w, 40)
  assert.equal(w.hp, 0)
  advance(w, 0.05, { use: true })
  tutorial(w)
  for (let i = 0; i < 200 && w.stage === 13; i++) {
    advance(w, 0.35, { root: true, use: true, right: true })
  }
  assert.equal(w.kills, 15)
  assert.deepEqual(saves, [13, 14])
  advance(w, 7)
  assert.ok(w.finished)
})

test('live combat distinguishes high shots and baton swings, roots interrupt and recharge', () => {
  const w = new Customs(13, () => {})
  w.kills = 6
  w.lesson = -1
  w.foes = []
  w.spawn()
  const [officer, , guard] = w.foes
  assert.equal(officer.gun, false)
  assert.equal(guard.gun, true)
  const swing = (enemy, keys) => {
    w.foes = [enemy]
    Object.assign(enemy, { x: w.p.x + 40, aim: tick, dir: -1 })
    advance(w, tick, keys)
  }
  swing(guard, { down: true })
  swing(officer, { jump: true })
  assert.equal(w.hp, 8)
  advance(w, 0.7)
  swing(guard, {})
  assert.equal(w.hp, 7)
  guard.aim = 0.2
  advance(w, 0.1, { root: true })
  assert.equal(guard.aim, 0)
  assert.equal(guard.hp, 1)
  advance(w, 0.6, { root: true })
  assert.equal(guard.hp, 1)
  advance(w, 1.5)
  advance(w, 0.1, { root: true })
  assert.equal(w.kills, 7)
})
