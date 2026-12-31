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
    const keepDistance = w.kills >= 12
    const right = !keepDistance || Math.floor(i / 8) % 2 === 1
    advance(w, 0.35, { root: true, use: !keepDistance, right, left: !right })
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

function duel(distance) {
  const w = new Customs(13, () => {})
  w.kills = 12
  w.lesson = -1
  w.foes = []
  w.spawn()
  assert.equal(w.foes.length, 3)
  const officer = w.foes.find((e) => e.officer)
  officer.x = w.p.x - distance
  w.foes = [officer]
  return [w, officer]
}

test('officer counters close blows with a kick and grabs an airborne attacker before the slam', () => {
  for (const n of [0, 1, 2, 3, 5]) {
    const [w, o] = duel(49)
    if (n === 2) w.air = 0.45
    w.attack(n)
    advance(w, 0.18)
    assert.equal(w.counter.kind, n === 2 ? 'slam' : 'kick')
    assert.equal(w.hp, 8)
    advance(w, 1.5, { root: true })
    assert.equal(o.hp, 10)
    assert.equal(w.hp, n === 2 ? 5 : 6)
    assert.equal(w.counter, null)
    assert.ok(w.p.x > o.x + 95)
  }
})
test('only ranged blood casts pierce the officer guard', () => {
  for (const [distance, n, loss] of [
    [50, 4, 0],
    [140, 4, 2],
    [140, 5, 3],
    [200, 5, 0],
    [120, 1, 0],
  ]) {
    const [w, o] = duel(distance)
    w.attack(n)
    advance(w, 0.24)
    assert.equal(o.hp, 10 - loss)
  }
})

test('guards enter through the car, falls persist per location and the customs barrier blocks passage', () => {
  const w = new Customs(13, () => {})
  tutorial(w)
  assert.equal(w.bodies.length, 6)
  assert.ok(w.bodies.every((a) => a.inside))
  assert.ok(w.foes.some((e) => e.entry > 0 || Math.abs(e.x - 420) < 90))
  advance(w, 1.2, { north: true })
  assert.equal(w.inside, false)
  assert.equal(w.bodies.length, 6)
  assert.ok(w.foes.every((e) => e.entry > 0))
  advance(w, 3.2, { right: true })
  assert.equal(w.p.x, 908)
  assert.ok(w.hp > 0)
  advance(w, 2.75, { left: true })
  assert.ok(w.atDoor)
  advance(w, 1.3, { north: true })
  assert.ok(w.inside)
  assert.equal(w.bodies.filter((a) => a.inside).length, 6)
})
test('a gun fired along one lane misses a target that has moved in depth', () => {
  const w = new Customs(13, () => {})
  w.kills = 6
  w.lesson = -1
  Object.assign(w.foes[0], { aim: 0.23, dir: -1 })
  advance(w, 0.27, { south: true })
  assert.ok(w.p.z > 30)
  assert.equal(w.hp, 8)
})
