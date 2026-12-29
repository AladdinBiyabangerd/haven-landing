import type { Bank } from './SnowPhysics'

export type Point = { x: number; y: number }
export type Stack = {
  bank: Bank
  offset: number
  radius: number
  count: number
  age: number
  spin: number
  collapse: number
}

export function center(stack: Stack) {
  return stack.bank.x + stack.offset
}

export function height(stack: Stack) {
  return [0, 1.94, 3.48, 4.88, 6.1][stack.count] * stack.radius
}

export function near(stack: Stack, point: Point) {
  const r = stack.radius
  return stack.count < 4 && Math.abs(point.x - center(stack)) <= r + 6
    && point.y >= stack.bank.y - height(stack) - 6 && point.y <= stack.bank.y + 2
}

export function place(stacks: Stack[], moving: Stack, point: Point) {
  const target = stacks.find(s => near(s, point) || (
    s.count < 4 && Math.abs(point.x - center(s)) < s.radius + 10 &&
    Math.abs(point.y - (s.bank.y - height(s))) < moving.radius + 14
  ))
  if (target && moving.count === 1) {
    target.count++
    target.age = 0
    target.radius = Math.min(22, Math.max(target.radius, moving.radius * 0.88))
    return
  }
  const bank = moving.bank
  moving.offset = Math.max(moving.radius, Math.min(bank.width - moving.radius, point.x - bank.x))
  stacks.push(moving)
}

export function mound(stack: Stack) {
  const { bank, offset, radius } = stack
  const step = bank.width / (bank.snow.length - 1)
  for (let i = 0; i < bank.snow.length; i++) {
    const distance = (i * step - offset) / (radius * 3.15)
    if (Math.abs(distance) >= 1) continue
    const peak = radius * 2.3 * (1 - distance * distance) ** 2
    bank.snow[i] = Math.max(bank.snow[i], peak)
  }
}
