import test from 'node:test'
import assert from 'node:assert/strict'
import {
  World,
  tick,
  player,
  move,
  watch,
  scan,
  walls,
  valid,
  snapshot,
  stages,
} from '../src/world.js'

function simulate(p, frames, held = {}, first = {}, blocks = walls) {
  for (let i = 0; i < frames; i++)
    move(p, held, i === 0 ? first : {}, blocks, [0, 2000], tick, () => {})
}
test('a wall stops a walk, full jumps clear it, releasing jump limits ascent', () => {
  const p = player(400)
  simulate(p, 120, { right: true })
  assert.equal(p.x, 472)
  const short = { ...p }
  simulate(short, 48, {}, { jump: true })
  simulate(p, 48, { right: true, jump: true }, { jump: true })
  assert.ok(p.y < short.y && p.y < 256)
  simulate(p, 110, { right: true })
  assert.ok(p.x > 552 && p.ground)
})
test('ledge grace expires, and taps shortly before landing are buffered', () => {
  const p = player(551)
  p.y = 256
  simulate(p, 10, { right: true })
  assert.ok(!p.ground)
  const late = { ...p }
  simulate(p, 1, { jump: true }, { jump: true })
  assert.ok(p.vy < 0)
  simulate(late, 18)
  simulate(late, 1, { jump: true }, { jump: true })
  assert.ok(late.vy > 0)
  simulate(late, 15, { jump: true })
  assert.ok(late.vy < 0)
})
test('standing still, exposure, cover, search, recovery and detection', () => {
  const ai = watch(),
    p = player(410)
  const t = (132 * Math.PI - 410) / 1.25
  const run = (n) => {
    for (let i = 0; i < n; i++) if (scan(ai, p, t, tick)) return true
    return false
  }
  run(150)
  assert.equal(ai.heat, 0)
  p.vx = 100
  run(40)
  assert.equal(ai.state, 'alert')
  run(60)
  assert.equal(ai.state, 'alarm')
  p.x = 485
  p.crouch = true
  run(1)
  assert.equal(ai.state, 'search')
  run(180)
  assert.equal(ai.state, 'patrol')
  p.x = 410
  p.crouch = false
  assert.equal(run(300), true)
})
test('ordered interactions, cutscenes, completion and validated checkpoints', () => {
  const saves = []
  const w = new World(0, (k, v) => {
    if (k === 'save') saves.push(v)
  })
  w.interact()
  assert.equal(w.stage, 0)
  for (let i = 0; i < 11; i++) {
    w.p.x = stages[i][1]
    for (let action = 0; action < 15 && w.stage === i; action++) {
      w.interact()
      for (let j = 0; j < 6000 && w.cut; j++) w.update(tick, {}, {})
      assert.equal(w.cut, '')
    }
    assert.equal(w.stage, i + 1)
  }
  assert.ok(w.finished && saves.every(valid))
  assert.equal(saves.length, 11)
  // A checkpoint from before the harbour was built still opens.
  assert.ok(valid({ ...snapshot(10), x: 2490 }))
  assert.ok(!valid({ ...snapshot(2), x: NaN }) && !valid(snapshot(1).stage))
})

test('a failed patrol returns to a playable safe checkpoint', () => {
  const w = new World(7, () => {})
  w.ai.state = 'alarm'
  w.ai.wait = tick
  w.update(tick, {}, {})
  assert.equal(w.cut, 'caught')
  for (let i = 0; i < 150; i++) w.update(tick, {}, {})
  assert.equal(w.cut, '')
  assert.equal(w.ai.state, 'patrol')
  assert.equal(w.p.x, snapshot(7).x)
})
test('a forged unlock or chapter is rejected; field order is immaterial', () => {
  const s = snapshot(3)
  assert.equal(valid({ ...s, unlocked: [1, 4] }), false)
  assert.equal(valid({ ...s, chapters: ['prologue'] }), false)
  assert.ok(valid(Object.fromEntries(Object.entries(s).reverse())))
})

import { street } from '../src/settlement.js'
test('street collision follows the visible slope in either direction', () => {
  const p = player(900)
  for (const dir of ['right', 'left'])
    for (let i = 0; i < 460; i++) {
      simulate(p, 1, { [dir]: true, run: true })
      assert.ok(p.ground)
      assert.equal(p.y, street(p.x))
    }
})

test('diagonal movement shares its speed budget with depth and can go around a fence', () => {
  const p = player(400)
  simulate(p, 48, { right: true, north: true })
  assert.ok(p.z < -30 && p.x > 420 && p.x < 434)
  assert.equal(p.y, street(p.x))
  simulate(p, 96, { right: true })
  assert.ok(p.x > 480 && p.x < 544)
  simulate(p, 60, { south: true })
  assert.ok(p.z <= -14)
  simulate(p, 90, { right: true })
  assert.ok(p.x > 552 && p.ground)
  simulate(p, 90, { south: true })
  assert.ok(p.z > 20)
})
test('the house threshold is traversed before entering and leaving, even on the return trip', () => {
  for (const stage of [2, 4, 6]) {
    const w = new World(stage, () => {})
    w.p.x = stages[stage][1]
    w.interact()
    for (let j = 0; j < 90; j++) w.update(tick, {}, {})
    assert.equal(w.cut, 'door')
    assert.ok(w.p.z < -30)
    assert.equal(w.inside, stage === 4)
    for (let j = 0; j < 150; j++) w.update(tick, {}, {})
    assert.equal(w.inside, stage !== 4)
    assert.equal(w.p.z, 0)
  }
})
