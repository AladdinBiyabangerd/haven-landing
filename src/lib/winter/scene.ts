import { listen } from './input'
import { paintSnow } from './SnowPaint'
import { SnowPhysics } from './SnowPhysics'
import { snowfall } from './snowfall'
import { measure } from './surfaces'

export function mount(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const context = canvas.getContext('2d')
  if (!context) return
  const c = context
  const world = new SnowPhysics()
  const { bounds, refresh, finish } = measure(canvas, world, signal)
  const phone = matchMedia('(max-width: 860px)')
  const dark = matchMedia('(prefers-color-scheme: dark)')
  const desktop = matchMedia('(min-width: 960px)')
  const menu = document.querySelector('[data-menu-btn]')
  const main = document.querySelector('main')!
  let field = snowfall(canvas, world, bounds, phone.matches, dark.matches)
  let dirty = true
  let frame = 0
  let last = 0
  let input: AbortController | undefined

  function draw(time: number) {
    frame = requestAnimationFrame(draw)
    if (!dirty && time - last < 32) return
    if (dirty) {
      refresh(phone.matches)
      const scale = Math.min(2, window.devicePixelRatio)
      const w = Math.round(bounds.width * scale)
      const h = Math.round(bounds.height * scale)
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        c.setTransform(scale, 0, 0, scale, 0, 0)
      }
      dirty = false
    }
    const dt = Math.min(0.065, (time - last) / 1000)
    last = time
    world.step(dt, bounds.bottom)
    c.clearRect(0, 0, bounds.width, bounds.height)
    field.fall(c, dt)
    paintSnow(c, world, field.ice)
    finish(c)
  }

  const invalidate = () => { dirty = true }
  const update = () => {
    field = snowfall(canvas, world, bounds, phone.matches, dark.matches)
    invalidate()
  }
  function pause() {
    cancelAnimationFrame(frame)
    input?.abort()
    input = undefined
  }
  function sync() {
    if (document.hidden || (!desktop.matches && menu?.getAttribute('aria-expanded') === 'true') ||
      document.querySelector(':modal, [role=dialog]:not([hidden])')) return pause()
    invalidate()
    if (input) return
    input = new AbortController()
    listen(world, input.signal)
    last = performance.now()
    frame = requestAnimationFrame(draw)
  }

  const resize = new ResizeObserver(invalidate)
  resize.observe(canvas)
  resize.observe(main)
  const changes = new MutationObserver(invalidate)
  changes.observe(main, { childList: true, subtree: true })
  const overlays = new MutationObserver(sync)
  if (menu) overlays.observe(menu, { attributes: true, attributeFilter: ['aria-expanded'] })
  overlays.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open', 'aria-modal'] })
  document.addEventListener('scroll', invalidate, { passive: true, capture: true, signal })
  document.addEventListener('transitionend', invalidate, { signal })
  document.addEventListener('visibilitychange', sync, { signal })
  desktop.addEventListener('change', sync, { signal })
  phone.addEventListener('change', update, { signal })
  dark.addEventListener('change', update, { signal })
  signal.addEventListener('abort', () => {
    pause()
    resize.disconnect()
    changes.disconnect()
    overlays.disconnect()
  }, { once: true })
  sync()
}
