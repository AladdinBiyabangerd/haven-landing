import test from 'node:test'
import assert from 'node:assert/strict'
import { Bank, Snow, center, horizontal, inSeason } from '../src/lib/winter/physics.ts'

function setup() {
  const snow = new Snow()
  const s = new Bank()
  s.seed = 4
  s.place(0, 500, 960, 23)
  snow.banks = [s]
  snow.advance(18)
  return { snow, s }
}

test('local seasonal boundaries across years', () => {
  for (const year of [2026, 2027, 2028]) {
    assert(!inSeason(new Date(year, 11, 19, 23, 59, 59)))
    assert(inSeason(new Date(year, 11, 20)))
    assert(inSeason(new Date(year + 1, 0, 10, 23, 59, 59)))
    assert(!inSeason(new Date(year + 1, 0, 11)))
    assert(!inSeason(new Date(year, 6, 1)))
  }
})

test('rolls either way, consumes only available area and recovers in 18 s', () => {
  const { snow, s } = setup()
  const area = s.depths.slice(10, 21).reduce((a, d) => a + 4 * d, 0)
  snow.roll(s, 40, 80)
  const b = snow.rolling
  assert(Math.abs(b.r ** 2 * Math.PI - area) < 0.001)
  const { r, angle } = b
  assert(angle > 0)
  assert.equal(s.depth(52), 0)
  snow.roll(s, 80, 40)
  assert.equal(b.r, r)
  assert(b.angle < angle)
  snow.roll(s, 40, 280)
  assert.equal(b.r, 22)
  snow.advance(0.41)
  assert(!snow.rolling)
  assert.equal(snow.balls.length, 1)
  snow.advance(18)
  assert.deepEqual(s.depths, s.limits)
})

test('drag, cancel, drop to a lower bank and follow geometry changes', () => {
  const { snow, s } = setup()
  const lower = new Bank()
  lower.place(0, 600, 960, 9)
  snow.banks.push(lower)
  snow.roll(s, 20, 140)
  snow.stop()
  const b = snow.balls[0]
  snow.held = b
  snow.cancel()
  assert(Math.abs(center(b) - 140) < 1e-8)
  snow.held = b
  snow.drop({ x: 400, y: 520 })
  assert.equal(b.bank, lower)
  lower.place(10, 510, 480, 9)
  assert.equal(center(b), 210)
})

test('four tap-created balls, selection, stacking, timed collapse and reuse', () => {
  const { snow, s } = setup()
  const tap = (x) => snow.tap({ x, y: 494 })
  for (const x of [120, 300, 500, 710]) tap(x)
  assert.equal(snow.balls.length, 4)
  const base = snow.balls[0]
  for (const [i, x] of [300, 500, 710].entries()) {
    tap(x)
    assert(snow.selected)
    tap(120)
    assert.equal(base.count, i + 2)
    if (i < 2) snow.advance(30)
  }
  assert.equal(snow.balls.length, 1)
  let burst = 0
  snow.burst = () => burst++
  const outside = s.depth(300)
  snow.advance(0.24)
  snow.advance(0.43)
  assert.equal(burst, 0)
  snow.advance(0.02)
  assert.equal(burst, 1)
  assert.equal(snow.balls.length, 0)
  assert.equal(outside, s.depth(300))
  assert(s.depth(120) > 2 * base.r)
  snow.roll(s, 112, 132)
  assert.equal(s.depth(120), 0)
  assert(snow.rolling.r > 10)
})

test('falls with gravity and breaks on next surface or at 85 px', () => {
  for (const gap of [45, 120]) {
    const { snow, s } = setup()
    const other = new Bank()
    other.place(960, 500 + gap, 300, 9)
    snow.banks.push(other)
    let hit = false
    snow.burst = (x, y) => {
      hit = true
      assert(x > 962)
      assert.equal(y, gap === 45 ? 545 : 563)
    }
    snow.roll(s, 760, 962)
    snow.advance(0.25)
    assert(!hit)
    snow.advance(0.2)
    assert(hit)
    assert.equal(snow.balls.length, 0)
  }
})

test('vertical scroll rejected and ball count bounded', () => {
  assert(!horizontal(1, 20))
  assert(!horizontal(0, 9))
  assert(horizontal(-12, 2))
  const { snow, s } = setup()
  for (let x = 20; x < 900; x += 50) {
    snow.roll(s, x, x + 30)
    snow.stop()
  }
  assert.equal(snow.balls.length, 12)
})
