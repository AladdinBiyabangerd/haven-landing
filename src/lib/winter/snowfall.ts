import { crystals } from './SnowPaint'
import type { SnowPhysics } from './SnowPhysics'

type Bounds = { left: number; top: number; bottom: number; width: number }

// Same crystal distribution, palette and motion as Heselo's SnowCanvas.
export function snowfall(canvas: HTMLCanvasElement, world: SnowPhysics, bounds: Bounds, phone: boolean, dark: boolean) {
  const css = getComputedStyle(canvas)
  const token = (key: string) => css.getPropertyValue('--color-' + key).trim()
  const ice = {
    dark, white: token('on-color'), blue: css.color, shade: css.borderTopColor,
    frost: css.borderBottomColor, ink: token(dark ? 'ink-inverse' : 'ink'),
    red: css.borderRightColor, orange: css.borderLeftColor, twig: token('ink-subtle'),
  }
  const sprites = crystals(ice)
  let elapsed = 0
  const flakes = Array.from({ length: phone ? 14 : 48 }, (_, i) => ({
    lastY: -1, landed: false, x: (i * 0.618 + 0.03) % 1, phase: Math.abs(Math.sin(i * 17 + 5)) * 137.3 % 1,
    speed: 24 + i * 17 % 32, size: 10 + i * 7 % 11, sprite: sprites[i % 3],
  }))

  function fall(ctx: CanvasRenderingContext2D) {
    const { left, width, top, bottom } = bounds
    const range = bottom - top + 42
    for (const [i, flake] of flakes.entries()) {
      const phase = (flake.phase + elapsed * flake.speed / range) % 1
      const x = left + flake.x * (width - left) + Math.sin(i + elapsed * 0.78) * 15
      const y = top + phase * range - 21
      if (y < flake.lastY) flake.landed = false
      if (!flake.landed && flake.lastY > 0 && i % 3 === 0) {
        flake.landed = world.land(x, flake.lastY, y)
      }
      flake.lastY = y
      if (flake.landed) continue
      const size = flake.size
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(i + elapsed * (i % 2 ? 0.39 : -0.27))
      ctx.globalAlpha = Math.min(1, phase * 12, (1 - phase) * 12) * (size / 28) * (dark ? 0.84 : 1)
      ctx.drawImage(flake.sprite, -size / 2, -size / 2, size, size)
      ctx.restore()
    }
  }

  return { ice, fall(ctx: CanvasRenderingContext2D, dt: number) {
    elapsed += dt
    fall(ctx)
  } }
}
