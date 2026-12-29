import { paintFigures } from './SnowmanPaint'
import type { Bank, SnowPhysics } from './SnowPhysics'

type Brush = CanvasRenderingContext2D
export type Ice = { white: string; blue: string; shade: string; dark: boolean; frost: string; ink: string; red: string; orange: string; twig: string }

function crystal(c: Brush, variant: number) {
  c.beginPath()
  for (let arm = 0; arm < 6; arm++) {
    c.rotate(Math.PI / 3)
    c.moveTo(0, 0)
    c.lineTo(0, -9)
    c.moveTo(-2.4, -7.4)
    c.lineTo(0, -5)
    c.lineTo(2.4, -7.4)
    if (variant === 1) {
      c.moveTo(-1.5, -4.4)
      c.lineTo(0, -3)
      c.lineTo(1.5, -4.4)
    } else if (variant === 2) {
      c.moveTo(0, -3)
      c.lineTo(2.6, -1.5)
    }
  }
}

// Rasterize the three crystals once per palette, including the fine ice rim.
export function crystals(ice: Ice) {
  return [0, 1, 2].map(variant => {
    const sprite = document.createElement('canvas')
    sprite.width = sprite.height = 48
    const c = sprite.getContext('2d')!
    c.translate(24, 24)
    c.scale(2.4, 2.4)
    c.lineCap = 'round'
    crystal(c, variant)
    c.lineWidth = ice.dark ? 1.55 : 1.8
    c.strokeStyle = ice.dark ? ice.white : ice.blue
    c.stroke()
    c.strokeStyle = ice.blue
    c.fillStyle = ice.white
    c.beginPath()
    c.arc(0, 0, 1.6, 0, Math.PI * 2)
    c.fill()
    c.lineWidth = 0.7
    if (!ice.dark) c.stroke()
    return sprite
  })
}

function paintBank(c: Brush, bank: Bank, ice: Ice) {
  const { x, y, width, snow, depth } = bank
  const step = width / (snow.length - 1)
  const shade = c.createLinearGradient(0, y - depth * 0.85, 0, y + 2)
  shade.addColorStop(0, ice.white)
  shade.addColorStop(0.74, ice.frost)
  shade.addColorStop(1, ice.shade)
  c.beginPath()
  c.moveTo(x, y)
  for (let i = 1; i < snow.length; i++) {
    const h = snow[i - 1]
    c.quadraticCurveTo(x + (i - 1) * step, y - h, x + (i - 0.5) * step, y - (h + snow[i]) / 2)
  }
  c.lineTo(x + width, y)
  for (let i = snow.length - 1; i >= 0; i--) {
    c.lineTo(x + i * step, y + Math.min(1.6, snow[i] * 0.32))
  }
  c.closePath()
  c.fillStyle = shade
  c.fill()
  c.fillStyle = ice.shade
  c.globalAlpha = 0.53
  for (let i = 1; i < snow.length; i++) {
    const h = snow[i]
    if (h < 2) continue
    const px = x + i * step
    for (let j = 0; j < h / 5; j++) {
      const fraction = (i * 0.618 + j * 0.37) % 1
      c.fillRect(px - j % 3, y - fraction * h * 0.86, 0.8, 0.8)
    }
  }
  c.globalAlpha = 1
}

function circle(c: Brush, x: number, y: number, radius: number) {
  c.beginPath()
  c.arc(x, y, radius, 0, Math.PI * 2)
  c.fill()
}

export function paintSnow(c: Brush, world: SnowPhysics, ice: Ice) {
  for (const bank of world.banks) paintBank(c, bank, ice)
  paintFigures(c, world, ice)
  c.fillStyle = ice.white
  c.strokeStyle = ice.shade
  c.lineWidth = 0.65
  for (const chip of world.chips) {
    c.globalAlpha = Math.min(1, chip.life * 3)
    circle(c, chip.x, chip.y, chip.radius)
    c.stroke()
  }
  c.globalAlpha = 1
}
