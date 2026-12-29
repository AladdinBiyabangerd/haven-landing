import { center, mound, near, place, type Point, type Stack } from './Snowman.ts'

export type Shelf = { x: number; y: number; width: number; depth: number }
export type Bank = Shelf & { snow: Float32Array; limit: Float32Array }
export type Ball = { bank: Bank; x: number; y: number; radius: number; spin: number; vx: number; vy: number; falling: boolean }
export type Chip = { x: number; y: number; vx: number; vy: number; radius: number; life: number }

export function createBank(shelf: Shelf, seed: number): Bank {
  const { width, depth } = shelf
  const count = Math.ceil(width / 4) + 1
  const limit = Float32Array.from({ length: count }, (_, i) => {
    const x = i * 4 + seed * 31
    const edge = Math.sqrt(Math.min(1, i / 2, (count - 1 - i) / 2))
    const wave = 0.78 + 0.13 * Math.sin(x / 49) + 0.06 * Math.sin(x / 15) + 0.03 * Math.cos(x / 6)
    return edge * depth * wave
  })
  return { ...shelf, limit, snow: limit.map(h => Math.min(1, h * 0.2)) }
}

function collect(bank: Bank, from: number, to: number) {
  const step = bank.width / (bank.snow.length - 1)
  const start = Math.max(0, Math.floor((Math.min(from, to) - bank.x - 3) / step))
  const end = Math.min(bank.snow.length - 1, Math.ceil((Math.max(from, to) - bank.x + 3) / step))
  let area = 0
  for (let i = start; i <= end; i++) {
    area += bank.snow[i] * step
    bank.snow[i] = 0
  }
  return area
}

export class SnowPhysics {
  banks: Bank[] = []
  ball: Ball | null = null
  chips: Chip[] = []
  pointer: Point | null = null
  stacks: Stack[] = []
  held: Stack | null = null
  elapsed = 0
  private touchPick = false
  private idle = 0

  land(x: number, previous: number, y: number) {
    for (const bank of this.banks) {
      if (x < bank.x || x > bank.x + bank.width) continue
      const index = Math.round((x - bank.x) / bank.width * (bank.snow.length - 1))
      const surface = bank.y - bank.snow[index]
      if (previous >= surface || y < surface) continue
      for (let i = Math.max(0, index - 2); i <= Math.min(bank.snow.length - 1, index + 2); i++) {
        const amount = 1.5 - Math.abs(index - i) * 0.55
        bank.snow[i] += Math.max(0, Math.min(bank.limit[i] - bank.snow[i], amount * 0.35))
      }
      return true
    }
    return false
  }

  refresh() {
    this.stacks = this.stacks.filter(s => this.banks.includes(s.bank))
    if (this.held && !this.banks.includes(this.held.bank)) this.held = null
    if (this.ball && !this.banks.includes(this.ball.bank)) this.ball = null
  }

  canPick(x: number, y: number) {
    return this.stacks.some(s => s.count === 1 && near(s, { x, y }))
  }

  press(x: number, y: number, touch = false) {
    this.park()
    this.pointer = { x, y }
    if (this.held) {
      this.release()
      return
    }
    const index = this.stacks.findIndex(s => s.count === 1 && near(s, { x, y }))
    if (index < 0) {
      if (touch && !this.stacks.some(s => near(s, { x, y }))) {
        const bank = this.banks.find(b => b.width > 65 && x > b.x && x < b.x + b.width &&
          y >= b.y - b.depth - 8 && y <= b.y + 4)
        if (bank && this.stacks.length < 12) {
          const radius = Math.min(18, Math.sqrt(collect(bank, x - 24, x + 24) / Math.PI))
          if (radius >= 4) place(this.stacks, { bank, offset: x - bank.x, radius, spin: 0, count: 1, age: 0, collapse: 0 }, { x, y })
        }
      }
      return
    }
    this.held = this.stacks.splice(index, 1)[0]
    this.touchPick = touch
  }

  release() {
    if (this.held && this.pointer) place(this.stacks, this.held, this.pointer)
    this.held = null
    this.park()
    this.pointer = null
  }

  lift() {
    if (this.held && this.touchPick) {
      this.touchPick = false
      return
    }
    this.release()
  }

  private park() {
    const b = this.ball
    if (!b || b.falling) return
    if (b.radius >= 5 && this.stacks.length < 12) {
      const piece = {
        bank: b.bank, offset: b.x - b.bank.x, radius: b.radius,
        count: 1, age: 0, spin: b.spin, collapse: 0,
      }
      place(this.stacks, piece, b)
    }
    this.ball = null
  }

  cancel() {
    if (this.held) this.stacks.push(this.held)
    this.held = null
    this.pointer = null
    this.park()
  }

  move(x: number, y: number) {
    const prev = this.pointer
    this.pointer = { x, y }
    if (this.held) {
      if (prev) this.held.spin += (x - prev.x) / 65
      return
    }
    if (this.ball?.falling) return
    if (this.ball && Math.abs(y - this.ball.bank.y) > 22) {
      this.park()
      return
    }
    if (!prev || prev.x === x || Math.abs(prev.y - y) > 32) return
    if (!this.ball && Math.abs(prev.y - y) > Math.abs(prev.x - x)) return
    if (!this.ball) {
      if (this.stacks.some(s => near(s, { x, y }))) return
      const bank = this.banks.find(b => x >= b.x && x <= b.x + b.width &&
        y >= b.y - b.depth - 8 && y <= b.y + 5)
      if (!bank || bank.width < 60) return
      const start = Math.max(bank.x, Math.min(bank.x + bank.width, x + Math.max(-28, Math.min(28, prev.x - x))))
      const mass = collect(bank, start, start)
      if (mass < 1) return
      this.ball = { bank, x: start, y: bank.y, radius: Math.sqrt(mass / Math.PI), spin: 0, vx: 0, vy: 0, falling: false }
    }
    this.roll(this.ball, x)
  }

  private roll(ball: Ball, x: number) {
    const { bank } = ball
    const next = Math.max(bank.x, Math.min(bank.x + bank.width, x))
    const travel = next - ball.x
    const mass = collect(bank, ball.x, next)
    ball.radius = Math.min(22, Math.sqrt(ball.radius ** 2 + mass / Math.PI))
    ball.spin += travel / ball.radius
    ball.x = next
    ball.y = bank.y - ball.radius
    ball.vx = Math.sign(travel) * Math.min(260, Math.abs(travel) * 32 + 65)
    this.idle = 0
    if (next <= bank.x || next >= bank.x + bank.width) this.drop()
  }

  drop() {
    if (this.ball && !this.ball.falling) {
      this.ball.falling = true
      this.ball.vy = -55
    }
    this.pointer = null
  }

  private scatter(ball: Pick<Ball, 'x' | 'y' | 'radius' | 'vx'>) {
    for (let i = 0; i < 24; i++) {
      const angle = Math.random() * Math.PI * 2
      const speed = 45 + Math.random() * 130
      this.chips.push({
        x: ball.x, y: ball.y, vx: Math.cos(angle) * speed + ball.vx * 0.2,
        vy: Math.sin(angle) * speed - 90, radius: 1 + Math.random() * ball.radius * 0.19,
        life: 0.35 + Math.random() * 0.4,
      })
    }
  }

  private settle(dt: number) {
    for (const s of this.stacks) {
      s.age += dt
      if (s.count !== 4) continue
      s.collapse = Math.min(1, Math.max(0, (s.age - 0.24) / 0.44))
      if (s.collapse === 1) {
        mound(s)
        this.scatter({ x: center(s), y: s.bank.y - s.radius, radius: s.radius, vx: 0 })
      }
    }
    this.stacks = this.stacks.filter(s => s.collapse < 1)
  }

  step(dt: number, floor: number) {
    this.elapsed += dt
    this.settle(dt)
    for (const { snow, limit } of this.banks) {
      for (let i = 0; i < snow.length; i++) {
        if (snow[i] > limit[i]) snow[i] = Math.max(limit[i], snow[i] - dt * 0.38)
        else snow[i] = Math.min(limit[i], snow[i] + dt * limit[i] / 18)
      }
    }
    const ball = this.ball
    this.idle += dt
    if (ball && this.idle > 0.4) this.park()
    if (ball?.falling) {
      ball.vy += 960 * dt
      ball.y += ball.vy * dt
      ball.x += ball.vx * dt
      ball.spin += ball.vx * dt / ball.radius
      if (ball.y >= Math.min(floor - ball.radius, ball.bank.y + 85)) {
        this.scatter(ball)
        this.ball = null
      }
    }
    for (const chip of this.chips) {
      chip.vy += 560 * dt
      chip.x += chip.vx * dt
      chip.y += chip.vy * dt
      chip.life -= dt
    }
    if (this.chips.length) this.chips = this.chips.filter(chip => chip.life > 0)
  }
}
