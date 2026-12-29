import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SnowPhysics, createBank } from '../src/lib/winter/SnowPhysics.ts'

for (const direction of [-1, 1]) {
  test('Roll, clear, fall, scatter and refill in direction ' + direction, () => {
    const world = new SnowPhysics()
    const bank = createBank({ x: 40, y: 100, width: 400, depth: 9 }, 1)
    world.banks.push(bank)
    world.move(240, 98)
    world.move(240 + direction * 20, 98)
    const first = world.ball!.radius
    world.move(240 + direction * 140, 98)
    assert.ok(world.ball!.radius > first)
    assert.equal(bank.snow[50 + direction * 16], 0)
    assert.equal(Math.sign(world.ball!.spin), direction)
    world.move(240 + direction * 220, 98)
    assert.ok(world.ball!.falling)
    for (let i = 0; i < 35; i++) world.step(1 / 60, 720)
    assert.equal(world.ball, null)
    assert.ok(world.chips.length > 0)
    for (let i = 0; i < 800; i++) world.step(1 / 30, 720)
    assert.deepEqual(bank.snow, bank.limit)
    assert.equal(world.chips.length, 0)
  })
}

test('Vertical movement leaves the snow intact', () => {
  const world = new SnowPhysics()
  const bank = createBank({ x: 0, y: 100, width: 220, depth: 8 }, 0)
  world.banks.push(bank)
  const initial = bank.snow.slice()
  world.move(80, 70)
  world.move(80, 99)
  assert.equal(world.ball, null)
  assert.deepEqual(bank.snow, initial)
})

test('Landing adds snow only around the point of contact', () => {
  const world = new SnowPhysics()
  const bank = createBank({ x: 0, y: 100, width: 200, depth: 10 }, 0)
  world.banks.push(bank)
  const before = bank.snow.slice()
  assert.equal(world.land(100, 50, 60), false)
  assert.equal(world.land(100, 80, 101), true)
  assert.ok(bank.snow[25] > before[25])
  assert.equal(bank.snow[18], before[18])
})

function winterScene() {
  const world = new SnowPhysics()
  const bank = createBank({ x: 0, y: 400, width: 1100, depth: 23 }, 0)
  world.banks.push(bank)
  assert.ok(Math.max(...bank.snow) <= 1)
  for (let i = 0; i < 300; i++) world.step(1 / 30, 400)
  return { world, bank }
}

function roll(world: SnowPhysics, x: number) {
  world.move(x + 140, 399)
  world.move(x + 120, 399)
  world.move(x, 399)
  world.move(x, 325)
}

test('Four balls form a snowman, collapse, and leave reusable snow', () => {
  const { world, bank } = winterScene()
  roll(world, 100)
  for (const x of [320, 540, 760]) {
    roll(world, x)
    assert.equal(world.stacks.length, 2)
    world.press(x, 390)
    assert.ok(world.held)
    world.move(100, 372)
    world.lift()
    assert.equal(world.stacks.length, 1)
    assert.equal(world.stacks[0].count, (x - 100) / 220 + 1)
  }
  for (let i = 0; i < 23; i++) world.step(1 / 30, 400)
  assert.equal(world.stacks.length, 0)
  assert.ok(world.chips.length > 0)
  assert.ok(bank.snow[25] > bank.limit[25])
  world.move(100, 399)
  world.move(112, 399)
  assert.equal(bank.snow[25], 0)
  assert.ok(world.ball!.radius > 5)
})

test('A parked ball can be picked up and placed by touch, and follows the shelf', () => {
  const { world, bank } = winterScene()
  roll(world, 100)
  roll(world, 320)
  world.press(320, 390, true)
  world.lift()
  assert.ok(world.held)
  world.press(100, 390, true)
  world.lift()
  bank.y -= 50
  world.refresh()
  assert.equal(world.stacks[0].count, 2)
  assert.equal(world.stacks[0].bank.y, 350)
  world.banks = []
  world.refresh()
  assert.equal(world.stacks.length, 0)
})

test('An idle ball stays parked and a cancelled drag restores the same ball', () => {
  const { world } = winterScene()
  world.move(350, 398)
  world.move(330, 398)
  world.move(180, 398)
  for (let i = 0; i < 90; i++) world.step(1 / 30, 400)
  assert.equal(world.ball, null)
  assert.equal(world.stacks.length, 1)
  const parked = world.stacks[0]
  world.press(180, 390)
  world.move(320, 300)
  world.cancel()
  assert.equal(world.stacks[0], parked)
  assert.equal(parked.offset, 180)
  assert.equal(world.held, null)
})

test('Touch can build from fresh snow without mouse input', () => {
  const { world } = winterScene()
  for (const x of [100, 200, 300]) {
    world.press(x, 398, true)
    world.lift()
    if (x === 100) continue
    world.press(x, 395, true)
    world.lift()
    world.press(100, 390, true)
    world.lift()
  }
  assert.equal(world.stacks.length, 1)
  assert.equal(world.stacks[0].count, 3)
})
