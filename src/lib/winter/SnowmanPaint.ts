import type { Ice } from './SnowPaint'
import type { SnowPhysics } from './SnowPhysics'
import { center, height, type Stack } from './Snowman'

type Brush = CanvasRenderingContext2D

function dot(c: Brush, x: number, y: number, r: number) {
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
}

// The silhouette rotates with the ball, while the light stays above it.
export function powder(c: Brush, x: number, y: number, r: number, spin: number, ice: Ice) {
  c.save()
  c.translate(x, y)
  c.scale(r, r * 0.97)
  const shade = c.createLinearGradient(-0.5, -1, 0.45, 1)
  shade.addColorStop(0, ice.white)
  shade.addColorStop(0.62, ice.frost)
  shade.addColorStop(1, ice.shade)
  c.rotate(spin)
  c.beginPath()
  for (let i = 0; i < 64; i++) {
    const a = i * Math.PI / 32
    const d = 1 + Math.sin(3 * a + r) * 0.04 + Math.sin(5 * a) * 0.026 + Math.cos(8 * a) * 0.012
    c.lineTo(Math.cos(a) * d, Math.sin(a) * d)
  }
  c.closePath()
  c.rotate(-spin)
  c.fillStyle = shade
  c.fill()
  c.lineWidth = 0.75 / r
  c.strokeStyle = ice.shade
  c.stroke()
  c.rotate(spin)
  for (let i = 0; i < 65; i++) {
    const distance = Math.sqrt(i / 72)
    c.fillStyle = i % 3 ? ice.white : ice.shade
    dot(c, Math.cos(i * 2.4) * distance, Math.sin(i * 2.4) * distance, 0.014 + (i % 4) * 0.006)
  }
  c.restore()
}

function arms(c: Brush, r: number, ice: Ice) {
  c.strokeStyle = ice.twig
  c.lineWidth = Math.max(1.4, r * 0.095)
  c.lineCap = 'round'
  for (const side of [-1, 1]) {
    c.beginPath()
    c.moveTo(side * r * 0.62, r * 0.1)
    c.lineTo(side * r * 1.42, -r * 0.46)
    c.moveTo(side * r * 1.07, -r * 0.28)
    c.lineTo(side * r * 1.09, -r * 0.6)
    c.stroke()
  }
}

function scarf(c: Brush, r: number, ice: Ice, time: number) {
  c.save()
  c.scale(r, r)
  c.fillStyle = ice.red
  c.beginPath()
  c.roundRect(-0.83, -0.16, 1.68, 0.39, 0.18)
  c.fill()
  c.translate(0.42, 0.12)
  c.rotate(-0.19 + Math.sin(time * 3.4) * 0.07)
  c.beginPath()
  c.roundRect(-0.19, -0.1, 0.42, 1.03, 0.1)
  c.fill()
  c.fillStyle = ice.white
  c.globalAlpha *= 0.48
  c.fillRect(-0.18, 0.69, 0.39, 0.075)
  c.restore()
}

function face(c: Brush, r: number, look: number, ice: Ice) {
  c.save()
  c.scale(r, r)
  c.translate(look * 0.25, 0)
  c.fillStyle = ice.ink
  for (const side of [-1, 1]) dot(c, side * 0.32, -0.14, 0.105)
  c.fillStyle = ice.orange
  c.beginPath()
  c.moveTo(-0.07, 0.06)
  c.lineTo(0.42 + look * 0.43, 0.16)
  c.lineTo(-0.07, 0.27)
  c.quadraticCurveTo(-0.2, 0.15, -0.07, 0.06)
  c.fill()
  c.restore()
}

function figure(c: Brush, s: Stack, world: SnowPhysics, ice: Ice) {
  const x = center(s)
  const r = s.radius
  const p = s.collapse
  const look = Math.tanh(((world.pointer?.x ?? x) - x) / 90)
  const sway = Math.sin(world.elapsed * 2 + s.offset) * 0.023
  c.save()
  c.translate(x, s.bank.y)
  c.rotate((s.count > 1 ? sway : 0) - Math.sin(p * Math.PI) * 0.25)
  c.scale(1 + p * p * 1.6, 1 - p * p * 0.76)
  const bodyY = s.count >= 3 ? -2.51 * r : -r
  if (s.count > 1) {
    c.save()
    c.translate(0, bodyY)
    arms(c, r, ice)
    c.restore()
  }
  powder(c, 0, -r, r, s.spin, ice)
  if (s.count >= 3) powder(c, 0, bodyY, r * 0.91, s.spin + 1, ice)
  if (s.count >= 2) {
    c.translate(0, bodyY - 1.42 * r)
    c.rotate(look * 0.105 + Math.sin(s.age * 12) * Math.exp(-s.age * 4) * 0.16)
    powder(c, 0, 0, r * 0.83, s.spin - 2, ice)
    c.globalAlpha = 1 - p * p
    face(c, r * 0.83, look, ice)
    if (s.count >= 3) {
      c.save()
      c.translate(0, r * 0.69)
      scarf(c, r, ice, world.elapsed)
      c.restore()
    }
    c.globalAlpha = 1
    if (s.count === 4) powder(c, 0, -1.31 * r, 0.73 * r, s.spin, ice)
  }
  c.restore()
}

export function paintFigures(c: Brush, world: SnowPhysics, ice: Ice) {
  for (const s of world.stacks) figure(c, s, world, ice)
  const b = world.ball
  if (b) powder(c, b.x, b.y, b.radius, b.spin, ice)
  const held = world.held
  if (!held || !world.pointer) return
  const mouse = world.pointer
  const target = world.stacks.find(s => Math.abs(center(s) - mouse.x) < s.radius + 10 &&
    Math.abs(s.bank.y - height(s) - mouse.y) < s.radius + 14)
  powder(c, target ? center(target) : mouse.x,
    target ? target.bank.y - height(target) - held.radius * 0.72 : mouse.y,
    held.radius, held.spin, ice)
}
