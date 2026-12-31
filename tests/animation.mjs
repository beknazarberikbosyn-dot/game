import test from 'node:test'
import assert from 'node:assert/strict'
import { actor, animate, types } from '../src/animation.js'
import { bend, grip } from '../src/figure.js'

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

test('every pose keeps both halves of a limb rigid, even at zero and excessive reach', () => {
  for (const length of [12.5, 15]) {
    for (const sign of [-1, 1]) {
      const origin = [5, -42]
      const aims = [
        [0, 0],
        [80, -68],
        [0, 2 * length],
        [-9, 18],
        ...Array.from({ length: 120 }, (_, i) => grip(i / 119)),
      ]
      for (const [dx, dy] of aims) {
        const [joint, end] = bend(...origin, dx, dy, length, sign)
        const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
        assert.ok(Math.abs(distance(origin, joint) - length) < 1e-6)
        assert.ok(Math.abs(distance(joint, end) - length) < 1e-6)
        assert.ok(
          Math.abs(
            distance(origin, end) - Math.min(length * 2, Math.hypot(dx, dy)),
          ) < 1e-6,
        )
      }
    }
  }
})
