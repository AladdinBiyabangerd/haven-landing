export function inSeason(date: Date) {
  return (date.getMonth() === 11 && date.getDate() >= 20) || (date.getMonth() === 0 && date.getDate() <= 10)
}

export const horizontal = (dx: number, dy: number) => Math.abs(dx) > Math.abs(dy) * 1.4
const clamp = (x: number, max: number) => Math.max(0, Math.min(max, x))
const step = 4

export class Bank {
  left = 0
  y = 0
  width = 0
  cap = 0
  visible = true
  depths: number[] = []
  limits: number[] = []
  seed = Math.random() * 100

  place(left: number, y: number, width: number, cap: number) {
    this.left = left
    this.y = y
    if (width === this.width && cap === this.cap) return
    this.width = width
    this.cap = cap
    this.limits = Array.from({ length: Math.ceil(width / step) }, (_, i) => {
      const t = i + this.seed
      const edge = Math.sqrt(clamp(Math.min(i * step + 1, width - i * step) / 18, 1))
      return (
        cap * edge * (0.74 + 0.14 * Math.sin(t * 0.13) + 0.08 * Math.cos(t * 0.31) + 0.04 * Math.sin(t * 2.7))
      )
    })
    const old = this.depths
    this.depths = this.limits.map((limit, i) =>
      old.length ? old[Math.floor((i * old.length) / this.limits.length)] : limit / cap,
    )
  }

  contains(x: number) {
    return x >= this.left && x < this.left + this.width
  }
  index(x: number) {
    return Math.floor((x - this.left) / step)
  }
  depth(x: number) {
    return this.depths[this.index(x)] ?? 0
  }

  grow(dt: number) {
    this.limits.forEach((limit, i) => {
      const d = this.depths[i]
      this.depths[i] = d > limit ? Math.max(limit, d - dt * 1.6) : Math.min(limit, d + (dt * limit) / 18)
    })
  }

  deposit(x: number, radius = 0) {
    const range = radius ? radius * 3 : 10
    for (
      let i = Math.max(0, this.index(x - range));
      i <= Math.min(this.depths.length - 1, this.index(x + range));
      i++
    ) {
      const u = (this.left + i * step + 2 - x) / range
      const h = Math.max(0, 1 - u * u) ** 2
      if (radius) this.depths[i] += h * radius * 2.3
      else if (this.depths[i] < this.limits[i])
        this.depths[i] = Math.min(this.limits[i], this.depths[i] + h * 0.7)
    }
  }

  collect(from: number, to: number, radius: number) {
    let budget = Math.PI * (22 ** 2 - radius ** 2)
    const dir = to < from ? -1 : 1
    for (let i = this.index(from); dir * (i - this.index(to)) <= 0 && budget > 0; i += dir) {
      if (!this.depths[i]) continue
      const area = Math.min(budget, this.depths[i] * step)
      this.depths[i] -= area / step
      budget -= area
    }
    return Math.sqrt(22 ** 2 - budget / Math.PI)
  }
}

export type Ball = {
  bank: Bank
  fraction: number
  r: number
  angle: number
  count: number
  age: number
  fall?: { x: number; start: number; vx: number; time: number }
}
export const center = (b: Ball) => b.bank.left + b.fraction * b.bank.width
export const height = (b: Ball) => b.r * [0, 2, 3.22, 4.26, 5.05][b.count]
export type Point = { x: number; y: number }

export class Snow {
  banks: Bank[] = []
  balls: Ball[] = []
  rolling?: Ball
  held?: Ball
  selected?: Ball
  idle = 0
  point = { x: 0, y: 0 }
  burst: (x: number, y: number) => void = () => {}

  at({ x, y }: Point, pad = 6) {
    return this.banks.find((s) => s.visible && s.contains(x) && y <= s.y + pad && y >= s.y - s.depth(x) - pad)
  }

  hit({ x, y }: Point, pad = 5) {
    return this.balls.find(
      (b) =>
        b !== this.held &&
        b.bank.visible &&
        !b.fall &&
        b.count < 4 &&
        Math.abs(x - center(b)) <= b.r + pad &&
        y >= b.bank.y - height(b) - pad &&
        y <= b.bank.y + pad,
    )
  }

  roll(s: Bank, from: number, to: number) {
    if (this.rolling?.bank !== s) this.stop()
    if (!this.rolling) {
      if (this.balls.length >= 12 || !s.contains(from)) return
      this.rolling = { bank: s, fraction: 0, r: 0, angle: 0, count: 1, age: 0 }
      this.balls.push(this.rolling)
    }
    const b = this.rolling
    this.idle = 0
    b.r = s.collect(from, to, b.r)
    b.angle += (to - from) / Math.max(1, b.r)
    b.fraction = (to - s.left) / s.width
    if (!s.contains(to)) {
      b.fall = { x: to, start: s.y - b.r, vx: Math.sign(to - from) * 85, time: 0 }
      this.rolling = undefined
    }
  }

  stop() {
    const b = this.rolling
    if (!b) return
    if (b.r < 4) this.balls.splice(this.balls.indexOf(b), 1)
    else
      b.fraction =
        clamp(center(b) - b.bank.left - b.r, b.bank.width - 2 * b.r) / b.bank.width + b.r / b.bank.width
    this.rolling = undefined
  }

  drop(point: Point) {
    const b = this.held
    if (!b) return
    const target = this.hit(point, 20)
    this.held = this.selected = undefined
    if (target) {
      target.count++
      target.age = 0
      this.balls.splice(this.balls.indexOf(b), 1)
      return
    }
    const s = this.banks
      .filter((s) => s.visible && s.contains(point.x) && s.y >= point.y - 12)
      .sort((a, b) => a.y - b.y)[0]
    if (s) {
      b.bank = s
      b.fraction = (clamp(point.x - s.left - b.r, s.width - 2 * b.r) + b.r) / s.width
    }
  }

  tap(point: Point) {
    const b = this.hit(point, 12)
    if (this.selected && b !== this.selected) {
      this.held = this.selected
      this.drop(point)
    } else if (b) {
      this.selected = this.selected === b ? undefined : b.count === 1 ? b : undefined
    } else {
      const s = this.at(point, 13)
      if (!s) return
      const dir = point.x > s.left + s.width / 2 ? -1 : 1
      this.roll(s, point.x + dir * Math.min(64, s.width / 2 - 1), point.x)
      this.stop()
    }
  }

  cancel() {
    this.held = this.selected = undefined
    this.stop()
  }

  advance(dt: number) {
    if ((this.idle += dt) >= 0.4) this.stop()
    for (const s of this.banks) if (s.visible) s.grow(dt)
    for (const b of [...this.balls]) {
      b.age += dt
      const f = b.fall
      if (f) {
        f.time += dt
        f.x += f.vx * dt
        const distance = 480 * f.time ** 2
        const floor = this.banks.find(
          (s) => s.visible && s.contains(f.x) && s.y > f.start + b.r && s.y <= f.start + distance + b.r,
        )
        if (!floor && distance < 85) continue
        this.burst(f.x, floor?.y ?? f.start + 85)
      } else if (b.count === 4 && b.age >= 0.68) {
        b.bank.deposit(center(b), b.r)
        this.burst(center(b), b.bank.y - b.r)
      } else continue
      this.balls.splice(this.balls.indexOf(b), 1)
    }
  }
}
