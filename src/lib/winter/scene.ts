import { Bank, Snow } from './physics'
import { crystals, drift, figures } from './paint'
import { listen } from './input'

function surfaces(snow: Snow, signal: AbortSignal) {
  const floor = new Bank()
  const cards = new Map<Element, Bank>()
  const protectedAreas: DOMRect[] = []
  let dirty = true
  const invalidate = () => {
    dirty = true
  }
  const resize = new ResizeObserver(invalidate)
  resize.observe(document.body)
  const selector = 'main :is(.card, .lfm, .banner, .shot, .sm, .sch, .am, .cm, .im, .pm, .ra)'
  function scan() {
    for (const el of cards.keys())
      if (!el.isConnected) {
        resize.unobserve(el)
        cards.delete(el)
      }
    document.querySelectorAll(selector).forEach((el) => {
      if (cards.has(el)) return
      cards.set(el, new Bank())
      resize.observe(el)
    })
    snow.banks = [...cards.values(), floor]
    dirty = true
  }
  scan()
  const changes = new MutationObserver(scan)
  changes.observe(document.querySelector('main')!, { subtree: true, childList: true })
  document.addEventListener('scroll', invalidate, { passive: true, capture: true, signal })
  document.addEventListener('transitionend', invalidate, { signal })
  signal.addEventListener('abort', () => {
    resize.disconnect()
    changes.disconnect()
  })
  return (w: number, h: number, reset: boolean) => {
    if (!dirty && !reset) return protectedAreas
    dirty = false
    protectedAreas.length = 0
    for (const el of document.querySelectorAll(
      'main :is(.btn, input, textarea, select, .link-inline, [role=tab], .price)',
    )) {
      const box = el.getBoundingClientRect()
      if (box.bottom > 0 && box.top < h && box.width) protectedAreas.push(box)
    }
    const mobile = w < 768
    floor.place(0, h, w, mobile ? 10 : 23)
    for (const [el, s] of cards) {
      const box = el.getBoundingClientRect()
      s.visible = box.width > 60 && box.top >= 65 && box.top < h - 12 && box.left < w && box.right > 0
      if (s.visible) s.place(box.left + 9, box.top + 1, box.width - 18, mobile ? 6 : 9)
    }
    return protectedAreas
  }
}

const random = Math.random
function flakes(snow: Snow, w: number, h: number, slow: boolean) {
  return Array.from({ length: Math.round((w < 768 ? 14 : 48) * (slow ? 0.65 : 1)) }, (_, i) => {
    const z = random()
    let x = random() * w,
      y = (((i + random()) * h) / (w < 768 ? 14 : 48)) * (slow ? 1 / 0.65 : 1)
    const size = 10 + z * 10,
      speed = 24 + 31 * z,
      spin = (0.27 + random() * 0.12) * (i % 2 ? 1 : -1)
    const phase = random() * 6.28
    return (c: CanvasRenderingContext2D, tiles: HTMLCanvasElement[], time: number, dt: number) => {
      const px = x + 15 * Math.sin(time * (0.65 + z * 0.26) + phase) + 6 * Math.sin(time * 0.38)
      const prev = y
      y += dt * speed
      if (i % 3 === 0) {
        for (const s of snow.banks) {
          if (!s.visible || !s.contains(px)) continue
          const top = s.y - s.depth(px)
          if (prev < top && y >= top) {
            s.deposit(px)
            y = h + 20
            break
          }
        }
      }
      if (y > h + 12) {
        x = random() * w
        y = -12
        return
      }
      c.save()
      c.globalAlpha =
        (0.48 + 0.47 * z) * Math.max(0, Math.min(1, y / 24, (h - y) / 20, px / 20, (w - px) / 20))
      c.translate(px, y)
      c.rotate(phase + time * spin)
      c.drawImage(tiles[i % 3], -size / 2, -size / 2, size, size)
      c.restore()
    }
  })
}

function wordmark(signal: AbortSignal) {
  const logo = document.createElement('canvas')
  logo.className = 'snow-logo'
  logo.setAttribute('aria-hidden', 'true')
  logo.width = 160
  logo.height = 16
  const pen = logo.getContext('2d')!
  pen.scale(2, 2)
  const bank = new Bank()
  bank.place(0, 6, 80, 5)
  document.querySelector('[data-header] .brand__name')?.append(logo)
  signal.addEventListener('abort', () => logo.remove())
  return (dt: number) => {
    bank.grow(dt)
    pen.clearRect(0, 0, 80, 8)
    drift(pen, bank)
  }
}

export function mount(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const context = canvas.getContext('2d')
  if (!context) return
  const c = context
  const snow = new Snow()
  const logo = wordmark(signal)
  const measure = surfaces(snow, signal)
  const cancel = listen(snow, signal)
  const slow = navigator.hardwareConcurrency <= 4
  const dark = matchMedia('(prefers-color-scheme: dark)')
  let tiles = crystals(dark.matches)
  dark.addEventListener(
    'change',
    () => {
      tiles = crystals(dark.matches)
    },
    { signal },
  )
  const red = getComputedStyle(document.body).getPropertyValue('--danger').trim()
  let particles: { x: number; y: number; vx: number; vy: number; life: number }[] = []
  snow.burst = (x, y) => {
    for (let i = 0; i < (slow ? 14 : 24); i++) {
      particles.push({
        x,
        y,
        vx: random() * 260 - 130,
        vy: -random() * 170 - 30,
        life: 0.35 + random() * 0.4,
      })
    }
  }
  let gaze = 0
  let w = 0,
    h = 0,
    resize = true,
    frame = 0,
    last = 0,
    time = 0
  let field: ReturnType<typeof flakes> = []
  window.addEventListener(
    'resize',
    () => {
      resize = true
    },
    { signal },
  )
  function fit() {
    w = innerWidth
    h = innerHeight
    const scale = Math.min(devicePixelRatio, slow ? 1.25 : 2)
    canvas.width = w * scale
    canvas.height = h * scale
    c.setTransform(scale, 0, 0, scale, 0, 0)
    field = flakes(snow, w, h, slow)
  }
  function draw(now: number) {
    frame = requestAnimationFrame(draw)
    if (now - last < 32) return
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    time += dt
    if (resize) fit()
    const protectedAreas = measure(w, h, resize)
    resize = false
    snow.advance(dt)
    logo(dt)
    c.clearRect(0, 0, w, h)
    for (const flake of field) flake(c, tiles, time, dt)
    for (const s of snow.banks) if (s.visible) drift(c, s)
    gaze += (snow.point.x - gaze) * (1 - Math.exp(-dt * 7))
    figures(c, snow, time, red, gaze)
    c.fillStyle = 'white'
    particles = particles.filter((p) => {
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 450 * dt
      c.globalAlpha = Math.min(1, p.life * 4)
      c.beginPath()
      c.arc(p.x, p.y, Math.min(3, p.life * 6), 0, Math.PI * 2)
      c.fill()
      return (p.life -= dt) > 0
    })
    c.globalAlpha = 1
    for (const box of protectedAreas) c.clearRect(box.left, box.top, box.width, box.height)
  }
  const menu = document.querySelector('[data-menu-btn]')
  function resume() {
    cancelAnimationFrame(frame)
    cancel()
    last = performance.now()
    if (
      !document.hidden &&
      !(menu?.getAttribute('aria-expanded') === 'true' && innerWidth < 960) &&
      !document.querySelector(':modal,[role=dialog]:not([hidden])')
    )
      frame = requestAnimationFrame(draw)
  }
  const overlays = new MutationObserver(resume)
  if (menu) overlays.observe(menu, { attributes: true, attributeFilter: ['aria-expanded'] })
  overlays.observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ['open', 'aria-modal'],
  })
  signal.addEventListener('abort', () => overlays.disconnect())
  matchMedia('(min-width:960px)').addEventListener('change', resume, { signal })
  document.addEventListener('visibilitychange', resume, { signal })
  signal.addEventListener('abort', () => cancelAnimationFrame(frame))
  resume()
}
