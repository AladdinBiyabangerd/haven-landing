import { createBank, type Bank, type Shelf, type SnowPhysics } from './SnowPhysics'
import type { Stack } from './Snowman'

const cards = 'main :is(.card, .lfm, .banner, .shot, .sm, .sch, .am, .cm, .im, .pm, .ra)'
const controls = 'main :is(.btn, input, textarea, select, .link-inline, [role=tab], .price)'

export function measure(canvas: HTMLCanvasElement, world: SnowPhysics, signal: AbortSignal) {
  const cache = new WeakMap<Element, Bank>()
  const parked = new WeakMap<Bank, Stack[]>()
  const bounds = { left: 0, top: 0, bottom: 0, width: 0, height: 0 }
  const protectedAreas: DOMRect[] = []
  const mark = document.querySelector('[data-header] .brand-mark')
  // The sticky header paints above the main canvas. Mirror only the logo shelf.
  const logo = document.createElement('canvas')
  logo.className = 'snow-logo'
  logo.setAttribute('aria-hidden', 'true')
  mark?.after(logo)
  const pen = logo.getContext('2d')
  let markRect: DOMRect | undefined
  signal.addEventListener('abort', () => logo.remove())

  function add(key: Element, shelf: Shelf) {
    const old = cache.get(key)
    const bank = old ?? createBank(shelf, world.banks.length)
    if (old && (old.width !== shelf.width || old.depth !== shelf.depth)) {
      const next = createBank(shelf, world.banks.length)
      const ratio = shelf.width / old.width
      for (const stack of [...world.stacks, ...(parked.get(old) ?? [])]) {
        if (stack.bank === old) stack.offset *= ratio
      }
      next.snow = next.limit.map((limit, i) => {
        const index = Math.round((i * (old.snow.length - 1)) / (next.limit.length - 1))
        return old.limit[index] ? (old.snow[index] * limit) / old.limit[index] : 0
      })
      Object.assign(bank, next)
    }
    Object.assign(bank, shelf)
    cache.set(key, bank)
    world.banks.push(bank)
    if (parked.has(bank)) {
      world.stacks.push(...parked.get(bank)!.slice(0, Math.max(0, 12 - world.stacks.length)))
      parked.delete(bank)
    }
  }

  function refresh(phone: boolean) {
    const { width, height } = canvas.getBoundingClientRect()
    const top = document.querySelector('[data-header]')?.getBoundingClientRect().bottom ?? 0
    Object.assign(bounds, { top, bottom: height, width, height })
    world.banks = []
    add(canvas, { x: 0, y: height, width, depth: phone ? 10 : 23 })
    markRect = !phone ? mark?.getBoundingClientRect() : undefined
    if (mark && markRect) {
      add(mark, { x: markRect.left, y: markRect.top + 5, width: markRect.width * 0.72, depth: 5 })
    } else pen?.clearRect(0, 0, logo.width, logo.height)
    for (const card of document.querySelectorAll(cards)) {
      const r = card.getBoundingClientRect()
      if (r.right <= 0 || r.left >= width || r.width < 100 || r.top < top + 6 || r.top > height - 10) continue
      const inset = Math.min(18, r.width * 0.07)
      add(card, { x: r.left + inset, y: r.top + 1, width: r.width - inset * 2, depth: phone ? 6 : 9 })
      if (world.banks.length >= 30) break
    }
    for (const s of world.stacks) {
      if (world.banks.includes(s.bank)) continue
      if (!parked.has(s.bank)) parked.set(s.bank, [])
      parked.get(s.bank)!.push(s)
    }
    world.refresh()
    protectedAreas.length = 0
    for (const el of document.querySelectorAll(controls)) {
      const r = el.getBoundingClientRect()
      if (r.bottom > 0 && r.top < height && r.width) protectedAreas.push(r)
    }
  }

  function finish(c: CanvasRenderingContext2D) {
    for (const r of protectedAreas) c.clearRect(r.left, r.top, r.width, r.height)
    if (!pen || !markRect) return
    const scale = canvas.width / bounds.width
    const width = Math.round(markRect.width * scale)
    const height = Math.round(8 * scale)
    if (logo.width !== width || logo.height !== height) {
      logo.width = width
      logo.height = height
    }
    pen.clearRect(0, 0, width, height)
    pen.drawImage(canvas, markRect.left * scale, markRect.top * scale, width, height, 0, 0, width, height)
  }
  return { bounds, refresh, finish }
}
