import { center, height, type Bank, type Snow } from './physics'

type Pen = CanvasRenderingContext2D
const tau = Math.PI * 2

function dot(c: Pen, x: number, y: number, r: number, color: string) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fill()
}

export function crystals(dark: boolean) {
  return [0, 1, 2].map((kind) => {
    const tile = document.createElement('canvas')
    tile.width = tile.height = 64
    const c = tile.getContext('2d')!
    c.translate(32, 32)
    c.lineCap = 'round'
    c.beginPath()
    for (let j = 0; j < 6; j++) {
      c.rotate(tau / 6)
      c.moveTo(0, 0)
      c.lineTo(0, 26)
      for (const side of [-1, 1]) {
        for (const y of kind === 0 ? [14, 21] : kind === 1 ? [17] : [11, 19]) {
          c.moveTo(0, y)
          c.lineTo(side * (kind === 1 ? 9 : 6), y + 5)
        }
        if (kind !== 0) {
          c.moveTo(0, 10)
          c.lineTo(side * 5, 3)
        }
      }
    }
    c.shadowColor = '#2581bf80'
    c.shadowBlur = 3
    c.strokeStyle = dark ? '#b7eaff' : '#3287bc'
    c.lineWidth = 4
    c.stroke()
    c.shadowBlur = 0
    c.lineWidth = 1.45
    c.strokeStyle = '#fff'
    c.stroke()
    dot(c, 0, 0, 3, 'white')
    return tile
  })
}

export function drift(c: Pen, s: Bank) {
  c.save()
  c.translate(s.left, s.y)
  c.beginPath()
  c.moveTo(0, 0)
  s.depths.forEach((d, i) => {
    c.quadraticCurveTo(i * 4 + 2, -d, Math.min(s.width, i * 4 + 4), -(d + (s.depths[i + 1] ?? 0)) / 2)
  })
  c.lineTo(s.width, 0)
  c.closePath()
  const g = c.createLinearGradient(0, -s.cap * 0.64, 0, 1)
  g.addColorStop(0, 'white')
  g.addColorStop(1, '#d0d6dd')
  c.shadowColor = '#15203355'
  c.shadowBlur = 3
  c.shadowOffsetY = 1
  c.fillStyle = g
  c.fill()
  c.shadowBlur = c.shadowOffsetY = 0
  c.clip()
  s.depths.forEach((d, i) => {
    if (d < 2) return
    const t = i + s.seed
    dot(c, i * 4 + 1, -d * (0.5 + 0.43 * Math.sin(t * 43)), 0.72, '#ffffffcc')
    dot(c, i * 4 + 3, -d * (0.5 + 0.4 * Math.sin(t * 17)), 0.5, '#15203324')
  })
  c.restore()
}

function lump(c: Pen, r: number, a: number) {
  c.save()
  c.scale(r, r)
  c.beginPath()
  for (let i = 0; i <= 48; i++) {
    const t = (tau * i) / 48
    const u = t - a
    const radius = 1 + 0.035 * Math.cos(3 * u) + 0.025 * Math.sin(7 * u) + 0.012 * Math.cos(13 * u)
    c.lineTo(Math.cos(t) * radius, Math.min(0.94, Math.sin(t) * radius))
  }
  c.closePath()
  const light = c.createRadialGradient(-0.3, -0.54, 0.1, 0, 0, 1.1)
  light.addColorStop(0, 'white')
  light.addColorStop(0.63, '#f1f4f7')
  light.addColorStop(1, '#bac2cc')
  c.shadowColor = '#15203366'
  c.shadowBlur = 4
  c.shadowOffsetY = 1
  c.fillStyle = light
  c.fill()
  c.shadowBlur = c.shadowOffsetY = 0
  c.rotate(a)
  for (let i = 1; i <= 46; i++) {
    const d = 0.91 * Math.sqrt(i / 46)
    dot(
      c,
      d * Math.sin(i * 2.4),
      d * Math.cos(i * 2.4),
      0.025 + (i % 3) * 0.013,
      i % 2 ? '#ffffffca' : '#52647a30',
    )
  }
  c.restore()
}

function face(c: Pen, r: number, look: number) {
  c.save()
  c.translate(look * r * 0.31, 0)
  for (const side of [-1, 1]) dot(c, side * r * 0.34, -r * 0.19, r * 0.126, '#152033')
  c.fillStyle = '#ed7717'
  c.beginPath()
  c.moveTo(-0.08 * r, -0.04 * r)
  c.lineTo((look < 0 ? -0.88 : 0.88) * r, 0.2 * r)
  c.lineTo(-0.08 * r, 0.28 * r)
  c.fill()
  c.restore()
}

function branches(c: Pen, r: number) {
  c.lineCap = 'round'
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side * r, r)
    c.beginPath()
    c.moveTo(0.45, 0)
    c.lineTo(1.58, -0.61)
    c.moveTo(1.27, -0.44)
    c.lineTo(1.31, -0.83)
    c.moveTo(1.42, -0.51)
    c.lineTo(1.72, -0.42)
    c.strokeStyle = '#fbe4c3'
    c.lineWidth = 0.19
    c.stroke()
    c.strokeStyle = '#643c26'
    c.lineWidth = 0.115
    c.stroke()
    c.restore()
  }
}

function scarf(c: Pen, r: number, time: number, red: string) {
  c.strokeStyle = red
  c.lineCap = 'round'
  c.lineWidth = r * 0.31
  c.beginPath()
  c.moveTo(-r * 0.52, 0)
  c.quadraticCurveTo(0, r * 0.16, r * 0.52, 0)
  c.moveTo(0.36 * r, 0.08 * r)
  c.quadraticCurveTo(r * 0.7, r * 0.42, r * (0.72 + 0.16 * Math.sin(time * 3)), r * 0.82)
  c.stroke()
}

export function figures(c: Pen, snow: Snow, time: number, red: string, gaze: number) {
  const target = snow.held && snow.hit(snow.point, 20)
  for (const b of snow.balls) {
    if (!b.bank.visible && snow.held !== b && !b.fall) continue
    const r = b.r
    if (r < 0.5) continue
    c.save()
    const x = center(b)
    const f = b.fall
    if (f) c.translate(f.x, f.start + 480 * f.time ** 2 + r)
    else if (snow.held === b) c.translate(snow.point.x, snow.point.y + r)
    else c.translate(x, b.bank.y)
    if (b === target || snow.selected === b) {
      c.setLineDash([4, 3])
      c.strokeStyle = '#14b8a6'
      c.lineWidth = 2
      c.beginPath()
      c.arc(0, b === target ? -height(b) - r * 0.4 : -r, r + 4, 0, tau)
      c.stroke()
      c.setLineDash([])
    }
    const t = b.count === 4 ? Math.max(0, (b.age - 0.24) / 0.44) : 0
    c.transform(1 + 1.65 * t * t, 0, -0.37 * Math.sin(t * Math.PI), 1 - 0.72 * t * t, 0, 0)
    if (b.count >= 3) c.rotate(0.023 * Math.sin(time * 2))
    c.translate(0, -r * 0.95)
    lump(c, r, b.angle)
    if (b.count >= 2) {
      if (b.count >= 3) c.translate(0, -1.46 * r)
      c.globalAlpha = 1 - t
      branches(c, r)
      c.globalAlpha = 1
      if (b.count >= 3) lump(c, 0.79 * r, 1)
      const size = b.count === 2 ? 0.73 : 0.61
      c.translate(0, -r * (b.count === 2 ? 1.53 : 1.23))
      lump(c, r * size, 2)
      c.globalAlpha = 1 - t
      face(c, r * size, Math.tanh((gaze - x) / 160))
      if (b.count >= 3) {
        c.translate(0, 0.52 * r)
        scarf(c, r, time, red)
        if (b.count === 4) {
          c.translate(0.13 * r, -1.51 * r)
          lump(c, 0.47 * r, 3)
        }
      }
    }
    c.restore()
  }
}
