import test from 'node:test'
import assert from 'node:assert/strict'
import { giant, articulate } from '../src/machines.js'
import { World, tick } from '../src/world.js'
test('plant, swing, step over and crushing keep both leg lengths and one impact per step', () => {
  const g = giant('test', 0, 288)
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
  let impacts = 0,
    prior
  g.vx = 15
  for (let i = 0; i < 216 * 10; i++) {
    g.clock = i * tick
    g.x = g.vx * g.clock
    g.high = i > 800
    g.stomp = i > 1700 ? 0.7 : 0
    articulate(g, tick, () => impacts++)
    for (const { hip, knee, ankle } of g.feet) {
      assert.ok(Math.abs(dist(hip, knee) - 64) < 1e-6)
      assert.ok(Math.abs(dist(knee, ankle) - 64) < 1e-6)
      assert.ok(ankle[1] <= -19 + 1e-6)
    }
    const planted = g.feet[Math.floor(i / 216) % 2 ? 0 : 1].ankle[0] + g.x
    if (i % 216) assert.ok(Math.abs(planted - prior) < 1e-6)
    prior = planted
  }
  assert.equal(impacts, 10)
})
test('airships fly nose first independently of the camera and set cargo on the ground', () => {
  const w = new World(5, () => {})
  w.cinematic('arrival')
  for (let i = 0; i < 940; i++) {
    w.cam = i % 2 ? 10 : 650
    w.update(tick, {}, {})
    for (const a of w.fleet.ships) assert.ok(a.vx * a.face >= 0)
  }
  for (const a of w.fleet.ships) {
    assert.equal(a.drop, 1)
    assert.equal(a.cargo.y, 259)
  }
})
import { spatial } from '../src/audio.js'
test('sound pans toward its source and decays symmetrically with distance', () => {
  const a = spatial(10, 200),
    b = spatial(390, 200)
  assert.equal(a.pan, -b.pan)
  assert.equal(a.volume, b.volume)
  assert.ok(a.volume < spatial(180, 200).volume)
})
test('camera pans towards the convoy without moving the player', () => {
  const w = new World(5, () => {})
  w.p.x = 1634
  w.cinematic('arrival')
  for (let i = 0; i < 470; i++) w.update(tick, {}, {})
  assert.ok(w.lens.y < 180 && w.lens.zoom > 1)
  assert.equal(w.p.x, 1634)
})

test('crossing a patrol boundary does not transfer the first guard’s alarm', () => {
  const w = new World(7, () => {})
  const [first, second] = w.fleet.guards
  first.sensor.state = 'alarm'
  first.sensor.wait = 1
  first.sensor.heat = 1
  w.p.x = 755
  w.update(tick, {}, {})
  assert.equal(first.state, 'alarm')
  assert.equal(first.target, w.p.x)
  assert.equal(second.state, 'scan')
  assert.notEqual(second.target, w.p.x)
  assert.equal(w.ai, first.sensor)
})

test('a resumed invasion never repeats the release of cargo or evacuation', () => {
  const events = []
  const w = new World(6, (id) => events.push(id))
  w.update(tick, {}, {})
  for (const ship of w.fleet.ships) {
    assert.equal(ship.state, 'released')
    assert.equal(ship.cargo.y, 259)
    assert.ok(ship.cargo.x > ship.port)
  }
  assert.ok(w.people.villagers.every((a) => !a.active))
  assert.ok(!events.includes('tread'))
})

test('a giant tears loose, stamps on the mages and a river crossing puts feet below the waterline', () => {
  const w = new World(7, () => {})
  w.cinematic('mages')
  const g = w.fleet.guards[2]
  const mages = w.people.city.filter((a) => a.role === 'defend')
  const sole = () => g.y + g.feet[1].ankle[1] + 19
  let highest = 288
  while (w.elapsed < w.breakTime - tick) {
    w.update(tick, {}, {})
    if (Math.abs(w.elapsed - 7) < tick) {
      assert.equal(g.state, 'resist')
      assert.ok(sole() < 288)
    }
    highest = Math.min(highest, sole())
    assert.ok(mages.every((a) => a.active))
    for (const { hip, knee, ankle } of g.feet) {
      assert.ok(
        Math.abs(Math.hypot(hip[0] - knee[0], hip[1] - knee[1]) - 64) < 0.01,
      )
      assert.ok(
        Math.abs(Math.hypot(ankle[0] - knee[0], ankle[1] - knee[1]) - 64) <
          0.01,
      )
    }
  }
  // The foot rises above their heads before it comes down over all three.
  assert.ok(highest < 230)
  for (let i = 0; i < 3; i++) w.update(tick, {}, {})
  assert.ok(Math.abs(sole() - 288) < 0.01)
  const foot = g.x + g.feet[1].ankle[0]
  assert.ok(mages.every((a) => !a.active && Math.abs(a.x - foot) < 40))
  const bank = new World(9, () => {})
  bank.cinematic('river')
  for (let i = 0; i < 11 * 120; i++) bank.update(tick, {}, {})
  assert.ok(bank.fleet.ford.y > 300)
})

test('moving into the first stride does not teleport the unloaded foot', () => {
  const g = giant('start', 2165, 291, 0.91)
  articulate(g, tick)
  const prev = g.feet.map((f) => g.x + f.ankle[0] * g.scale)
  g.vx = 17
  for (let i = 0; i < 20; i++) {
    g.x += tick * g.vx
    g.clock += tick
    articulate(g, tick)
    for (const [j, foot] of g.feet.entries()) {
      assert.ok(Math.abs(prev[j] - g.x - foot.ankle[0] * g.scale) < 1e-6)
    }
  }
})

test('patrol beam tracks its sensor while the armored body pivots and the hands swing', () => {
  const w = new World(7, () => {})
  const g = w.fleet.guards[0]
  let left = false,
    right = false,
    front = false
  for (let i = 0; i < 120 * 7; i++) {
    w.update(tick, {}, {})
    assert.equal(g.target, g.sensor.target)
    assert.ok(Math.abs(g.views.reduce((sum, x) => sum + x, 0) - 1) < 1e-6)
    left ||= g.profile < -0.64 && g.lens[0] < g.x - 40
    right ||= g.profile > 0.64 && g.lens[0] > g.x + 40
    front ||= g.views[0] === 1
    for (const { shoulder, elbow, hand } of g.arms) {
      assert.ok(
        Math.abs(
          Math.hypot(elbow[0] - shoulder[0], elbow[1] - shoulder[1]) - 55,
        ) < 1e-6,
      )
      assert.ok(
        Math.abs(Math.hypot(elbow[0] - hand[0], elbow[1] - hand[1]) - 51) <
          1e-6,
      )
    }
  }
  assert.ok(left && front && right)
})

test('hunters lift a foot and only knock runners down on contact on the road and at the port', () => {
  for (const stage of [7, 9]) {
    const w = new World(stage, () => {})
    const g = stage === 7 ? w.fleet.guards[0] : w.fleet.hunter
    w.cam = g.x - 320
    w.p.x = g.x - 210
    let lifted = false,
      landed = false
    for (let i = 0; i < 600; i++) {
      w.update(tick, {}, {})
      if (!g.hunt) continue
      const f = g.feet[g.hunt.side > 0 ? 1 : 0]
      if (!g.hunt.hit) {
        if (f.ankle[1] < -65) lifted = true
        assert.equal(g.hunt.a.struck, false)
      } else {
        assert.ok(Math.abs(f.ankle[1] + 19) < 0.01)
        assert.ok(Math.abs(g.x + f.ankle[0] - g.hunt.a.x) < 1)
        assert.equal(g.hunt.a.state, 'down')
        landed = true
        break
      }
    }
    assert.ok(lifted && landed)
  }
})
