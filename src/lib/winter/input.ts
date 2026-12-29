import { horizontal, type Point, type Snow } from './physics'

export function listen(snow: Snow, signal: AbortSignal) {
  let start: Point | undefined
  let pointer = -1
  let moved = false
  let last: Point | undefined
  const root = document.documentElement
  function cancel() {
    snow.cancel()
    delete root.dataset.snowCursor
    start = last = undefined
    pointer = -1
  }

  function input(e: PointerEvent) {
    if (
      e.type === 'pointerdown' &&
      document.querySelector(':modal, [role=dialog]:not([hidden]), [data-menu-btn][aria-expanded=true]')
    )
      return cancel()
    if (!e.isPrimary || (pointer !== -1 && pointer !== e.pointerId)) return
    const touch = e.pointerType !== 'mouse'
    const p = { x: e.clientX, y: e.clientY }
    const prev = last
    last = snow.point = p
    const hit = snow.hit(p, touch ? 12 : 4)
    const blocked =
      e.target instanceof Element &&
      e.target.closest(
        'a,button,input,select,textarea,summary,form,[contenteditable],[draggable=true],[data-plans-track],dialog,[role=button]',
      )
    if (e.type === 'pointerdown') {
      if (blocked || e.button !== 0 || (touch && Math.min(p.x, innerWidth - p.x) < 16)) return cancel()
      start = p
      moved = false
      pointer = e.pointerId
      snow.stop()
      if (hit?.count === 1 && (!touch || !snow.selected)) snow.held = hit
    }
    if (e.type === 'pointerup') {
      if (touch && start && !moved) {
        snow.held = undefined
        snow.tap(p)
      } else if (snow.held) snow.drop(p)
      snow.stop()
      start = last = undefined
      pointer = -1
      delete root.dataset.snowCursor
      return
    }
    if (start && Math.hypot(p.x - start.x, p.y - start.y) > 6) moved = true
    if (snow.held) {
      root.dataset.snowCursor = 'grabbing'
      return
    }
    if (blocked || (touch && !start) || (!touch && e.buttons)) {
      delete root.dataset.snowCursor
      snow.stop()
      return
    }
    if (hit?.count === 1 && !snow.rolling) {
      root.dataset.snowCursor = 'grab'
      return
    } else delete root.dataset.snowCursor
    if (!prev || (touch && !moved)) return
    if (touch && start && !horizontal(p.x - start.x, p.y - start.y)) return cancel()
    const s = snow.rolling?.bank ?? snow.at(prev, touch ? 13 : 5)
    if (!s || p.y > s.y + 12 || p.y < s.y - Math.max(s.depth(p.x), 24) - 10) return snow.stop()
    if (horizontal(p.x - prev.x, p.y - prev.y)) snow.roll(s, prev.x, p.x)
  }

  const opts = { passive: true, signal }
  window.addEventListener('pointermove', input, opts)
  window.addEventListener('pointerdown', input, opts)
  window.addEventListener('pointerup', input, opts)
  window.addEventListener('pointercancel', cancel, opts)
  window.addEventListener('blur', cancel, opts)
  document.addEventListener(
    'pointerleave',
    (e) => {
      if (e.pointerType === 'mouse') cancel()
    },
    opts,
  )
  signal.addEventListener('abort', cancel, { once: true })
  return cancel
}
