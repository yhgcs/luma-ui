import { clamp } from './internal.js'

export interface PathPoint {
  x: number
  y: number
}
export interface Viewport extends PathPoint {
  scale: number
}
export const home: Viewport = { x: 0, y: 0, scale: 1 }
export function viewport(value: Viewport, max: number): Viewport {
  const scale = clamp(value.scale, 1, clamp(max, 1, 16))
  const lim = 50 * (scale - 1)
  return { scale, x: clamp(value.x, -lim, lim), y: clamp(value.y, -lim, lim) }
}
export function zoomAt({ scale, x, y }: Viewport, next: number, anchor: PathPoint, max: number) {
  const z = clamp(next, 1, max)
  return viewport(
    { scale: z, x: anchor.x - ((anchor.x - x) * z) / scale, y: anchor.y - ((anchor.y - y) * z) / scale },
    max,
  )
}
export function profile(values: readonly number[]) {
  const data = values.length ? values.map((n) => (Number.isFinite(n) ? n : 0)) : [0]
  if (data.length === 1) data.push(data[0])
  const low = data.reduce((a, b) => Math.min(a, b)),
    high = data.reduce((a, b) => Math.max(a, b))
  const points = data.map((height, i) => ({
    x: (i / (data.length - 1)) * 100,
    y: high === low ? 50 : 88 - (76 * (height - low)) / (high - low),
  }))
  return {
    points,
    read: (percent: number) => {
      const n = (clamp(percent, 0, 100) * (data.length - 1)) / 100
      const a = Math.floor(n),
        b = Math.ceil(n),
        f = n - a
      return { y: points[a].y * (1 - f) + points[b].y * f, height: data[a] * (1 - f) + data[b] * f }
    },
  }
}

export function route(points: readonly PathPoint[], width: number, height: number) {
  const samples = points.length ? points : [{ x: 0, y: 50 }]
  const positions = samples.map((p) => ({
    x: (clamp(p.x, 0, 100) * width) / 100,
    y: (clamp(p.y, 0, 100) * height) / 100,
  }))
  let length = 0
  const lines = positions.slice(1).map(({ x, y }, i) => {
    const a = positions[i],
      dx = x - a.x,
      dy = y - a.y,
      len = Math.hypot(dx, dy)
    const offset = length
    length += len
    return { a, dx, dy, len, offset }
  })
  return {
    points: positions.map((p) => p.x + ',' + p.y).join(' '),
    length,
    at(percent: number) {
      const d = (length * clamp(percent, 0, 100)) / 100
      const part = lines.find((s) => s.len && s.offset + s.len >= d)
      if (!part) return positions[positions.length - 1]
      const t = (d - part.offset) / part.len
      return { x: part.a.x + part.dx * t, y: part.a.y + part.dy * t }
    },
    nearest(x: number, y: number) {
      let score = Infinity,
        offset = 0
      for (const line of lines) {
        const { a, dx, dy, len } = line
        if (!len) continue
        const t = clamp(((x - a.x) * dx + (y - a.y) * dy) / (len * len), 0, 1)
        const error = Math.hypot(x - a.x - dx * t, y - a.y - dy * t)
        if (error < score) {
          score = error
          offset = line.offset + t * len
        }
      }
      return length ? (offset / length) * 100 : 0
    },
  }
}
