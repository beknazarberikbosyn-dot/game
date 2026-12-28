import test from 'node:test'
import assert from 'node:assert/strict'
import { actor, animate, types } from '../src/animation.js'
test('local gait is continuous through acceleration, facial changes and pause', () => {
  for (const type of types) {
    const a = actor('check', type, 0, 0)
    a.vx = 112
    animate(a, 'walk', 'neutral', 0.12)
    const { phase } = a
    animate(a, 'run', 'fear', 0)
    assert.equal(a.phase, phase)
    animate(a, 'talk', 'sad', 0.1)
    assert.equal(a.phase, phase)
    assert.equal(a.stateTime, 0.1)
    assert.ok(Object.values(a.pose).every(Number.isFinite))
  }
})
