import type { SnowPhysics } from './SnowPhysics.ts'
import { near } from './Snowman.ts'

// Landing pages can have multiple shelves below a drop, unlike the panel floor.
export function settleOnShelf(world: SnowPhysics, x: number, y: number) {
  const held = world.held
  if (!held || world.stacks.some((s) => near(s, { x, y }))) return
  const below = world.banks.filter((b) => b.width > 65 && x >= b.x && x <= b.x + b.width && b.y >= y - 12)
  const shelf = below.sort((a, b) => a.y - b.y)[0]
  if (shelf) held.bank = shelf
}

export function listen(world: SnowPhysics, signal: AbortSignal) {
  const root = document.documentElement
  const interactive =
    'button,a,input,textarea,select,form,summary,[role="button"],[contenteditable],[draggable=true],[data-plans-track],dialog'
  const blocked = (e: PointerEvent) => !(e.target instanceof Element) || e.target.closest(interactive)
  const cancel = () => {
    world.cancel()
    delete root.dataset.snowCursor
  }
  const move = (e: PointerEvent) => {
    if (!e.isPrimary) return
    if (!world.held && (blocked(e) || (e.buttons && e.pointerType === 'mouse'))) return cancel()
    world.move(e.clientX, e.clientY)
    if (world.held) root.dataset.snowCursor = 'grabbing'
    else if (world.canPick(e.clientX, e.clientY)) root.dataset.snowCursor = 'grab'
    else delete root.dataset.snowCursor
  }
  const press = (e: PointerEvent) => {
    if (e.button !== 0 || !e.isPrimary) return
    const touch = e.pointerType === 'touch'
    if (blocked(e) || (touch && Math.min(e.clientX, innerWidth - e.clientX) < 16)) return cancel()
    if (world.held) settleOnShelf(world, e.clientX, e.clientY)
    world.press(e.clientX, e.clientY, touch)
    if (world.held) root.dataset.snowCursor = 'grabbing'
  }
  const lift = (e: PointerEvent) => {
    if (!e.isPrimary) return
    if (world.held && e.pointerType !== 'touch') settleOnShelf(world, e.clientX, e.clientY)
    world.lift()
    delete root.dataset.snowCursor
  }
  const opts = { passive: true, signal }
  window.addEventListener('blur', cancel, opts)
  window.addEventListener('pointerdown', press, opts)
  window.addEventListener('pointermove', move, opts)
  window.addEventListener('pointercancel', cancel, opts)
  window.addEventListener('pointerup', lift, opts)
  signal.addEventListener('abort', cancel, { once: true })
  return cancel
}
