import test from 'node:test'
import assert from 'node:assert/strict'
import { inSeason } from '../src/lib/winter/season.ts'
import { SnowPhysics, createBank } from '../src/lib/winter/SnowPhysics.ts'
import { center } from '../src/lib/winter/Snowman.ts'

function setup() {
  const world = new SnowPhysics()
  const bank = createBank({ x: 0, y: 500, width: 960, depth: 23 }, 4)
  world.banks = [bank]
  world.step(18, 700)
  return { world, bank }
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

test('rolling uses real area, reverses direction and does not grow on cleared snow', () => {
  const { world, bank } = setup()
  const total = () => bank.snow.reduce((a, d) => a + d * 4, 0)
  const before = total()
  world.move(40, 498)
  world.move(60, 498)
  const { radius, spin } = world.ball
  assert(Math.abs(radius ** 2 * Math.PI - (before - total())) < 0.001)
  world.move(40, 498)
  assert.equal(world.ball.radius, radius)
  assert(world.ball.spin < spin)
  world.move(280, 498)
  assert.equal(world.ball.radius, 22)
  world.step(0.41, 700)
  assert.equal(world.stacks.length, 1)
  world.step(18, 700)
  assert.deepEqual(bank.snow, bank.limit)
})

test('cancel restores the ball, then a drop follows a lower shelf', async () => {
  const { settleOnShelf } = await import('../src/lib/winter/input.ts')
  const { world } = setup()
  const lower = createBank({ x: 0, y: 600, width: 960, depth: 9 }, 1)
  world.banks.push(lower)
  world.move(20, 499)
  world.move(140, 499)
  world.release()
  const b = world.stacks[0]
  world.press(140, 490)
  world.cancel()
  assert.equal(center(b), 140)
  world.press(140, 490)
  world.move(400, 520)
  settleOnShelf(world, 400, 520)
  world.lift()
  assert.equal(b.bank, lower)
  lower.x = 10
  lower.y = 510
  world.refresh()
  assert.equal(center(b), 410)
})

test('four taps build a figure, collapse on time and return snow locally', () => {
  const { world, bank } = setup()
  const tap = x => {
    world.press(x, 494, true)
    world.lift()
  }
  for (const x of [120, 300, 500, 710]) tap(x)
  assert.equal(world.stacks.length, 4)
  const base = world.stacks[0]
  for (const [i, x] of [300, 500, 710].entries()) {
    tap(x)
    assert(world.held)
    tap(120)
    assert.equal(base.count, i + 2)
    if (i < 2) world.step(30, 700)
  }
  const outside = bank.snow[75]
  world.step(0.24, 700)
  assert.equal(base.collapse, 0)
  world.step(0.43, 700)
  assert.equal(world.stacks.length, 1)
  world.step(0.02, 700)
  assert.equal(world.chips.length, 24)
  assert.equal(world.stacks.length, 0)
  assert.equal(outside, bank.snow[75])
  assert(bank.snow[30] > 2 * base.radius)
  world.move(112, 499)
  world.move(132, 499)
  assert.equal(bank.snow[30], 0)
  assert(world.ball.radius > 10)
})

test('falling ball scatters at the floor or after 85 px', () => {
  for (const gap of [45, 160]) {
    const { world } = setup()
    world.move(760, 499)
    world.move(800, 499)
    world.move(962, 499)
    assert(world.ball.falling)
    const ball = world.ball
    for (let i = 0; i < 100 && world.ball; i++) world.step(0.01, 500 + gap)
    const expected = Math.min(500 + gap - ball.radius, 585)
    assert(ball.y >= expected && ball.y < expected + 6)
    assert.equal(world.chips.length, 24)
  }
})

test('vertical scroll does not roll, and balls are bounded', () => {
  const { world } = setup()
  world.move(40, 480)
  world.move(41, 499)
  assert.equal(world.ball, null)
  for (let x = 20; x < 900; x += 60) {
    world.move(x, 498)
    world.move(x + 30, 498)
    world.release()
  }
  assert.equal(world.stacks.length, 12)
})
