// Equirectangular albedo textures, generated once for each world. All noise is
// periodic at the longitude seam. Coordinates and shading are cached separately.
import { clamp } from './internal.js'
export type Surface = 'gas' | 'ice' | 'volcanic'
const TAU = Math.PI * 2
const W = 1024,
  H = 512
const colors = {
  gas: [
    '241733',
    '663856',
    'b15c50',
    'eea06e',
    'ffdba6',
    'ffd2a2',
    'cf7551',
    'bc5939',
    'f6ae75',
    'fff3ca',
  ],
  ice: ['131a52', '263ba4', '2f6cf0', '53c1e8', '73d3d6', 'bbf7f8', 'e0feff'],
  volcanic: ['16132c', '33273d', '694449', 'bc563f', 'f56b23', 'ffc252', 'fff3c2'],
}
const cache = new Map<Surface, Uint8ClampedArray>()
export function randomSource(seed: number) {
  let n = seed | 0
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) | 0
    return (n >>> 0) / 4294967296
  }
}
function albedo(type: Surface) {
  const cached = cache.get(type)
  if (cached) return cached
  const image = new Uint8ClampedArray(W * H * 3)
  const palette = colors[type].map((c) => [
    parseInt(c.slice(0, 2), 16),
    parseInt(c.slice(2, 4), 16),
    parseInt(c.slice(4), 16),
  ])
  const rand = randomSource(417)
  const grid = Float32Array.from({ length: 256 * 256 }, () => rand() - 0.5)
  function noise(u: number, v: number, scale: number) {
    const x = u * scale,
      y = v * scale
    const a = Math.floor(x),
      b = Math.floor(y)
    const dx = x - a,
      dy = y - b
    const p = dx * dx * (3 - 2 * dx),
      q = dy * dy * (3 - 2 * dy)
    const l = a & (scale - 1) & 255,
      r = (a + 1) & (scale - 1) & 255
    const t = (b & 255) << 8,
      bt = ((b + 1) & 255) << 8
    return (
      ((1 - p) * grid[t + l] + p * grid[t + r]) * (1 - q) +
      ((1 - p) * grid[bt + l] + p * grid[bt + r]) * q
    )
  }
  function field(u: number, v: number) {
    return (
      noise(u, v, 8) * 0.6 +
      noise(u, v, 16) * 0.33 +
      noise(u, v, 32) * 0.22 +
      noise(u, v, 64) * 0.13 +
      noise(u, v, 128) * 0.07 +
      noise(u, v, 256) * 0.045
    )
  }
  const band = Array.from(
    { length: 1024 },
    (_, i) =>
      0.56 +
      0.11 * Math.sin(i * 0.071) +
      0.098 * Math.cos(i * 0.125) +
      0.028 * Math.sin(i * 0.59) +
      0.019 * Math.cos(i * 1.39) +
      0.014 * rand(),
  )
  for (let y = 0; y < H; y++) {
    const v = y / H
    for (let x = 0; x < W; x++) {
      const u = x / W
      const swirl = field(u, v)
      const n = field(u + 0.1 * swirl, v - 0.092 * swirl)
      let p
      if (type === 'gas') {
        const s = Math.sin(TAU * (v * 4))
        const d = Math.hypot((u - 0.54) * 9, (v - 0.37) * 17)
        const storm = d < 1 ? (1 - d) * 0.19 * Math.sin(4 * d) : 0
        const z = (v + 0.028 * n + 0.014 * swirl + 0.017 * s * Math.sin(u * TAU * 5) + storm) * 970 + 22
        p =
          band[clamp(Math.floor(z), 0, 1023)] +
          0.11 * n +
          0.065 * Math.sin(z * 0.015) +
          0.047 * Math.cos(z * 0.04)
        if (d < 1) p += (1 - d) * (0.16 * Math.sin(26 * d + 0.9 * n) - 0.21)
      } else if (type === 'ice') {
        p =
          0.36 +
          0.56 * n +
          0.22 * swirl +
          Math.pow(2 * Math.abs(0.5 - v), 4) * 0.58 +
          0.16 * Math.pow(Math.abs(Math.cos(n * 15 + swirl * 6)), 8)
      } else {
        const fault = Math.abs(n + 0.29 * swirl)
        p = 0.11 + 0.31 * Math.abs(swirl) + 0.72 * Math.exp(-fault * 32) + 0.1 * Math.sin(n * 17)
      }
      const value = clamp(p, 0, 1) * (palette.length - 1)
      const i = Math.min(palette.length - 2, Math.floor(value)),
        t = value - i
      const grain = (rand() - 0.5) * (type === 'gas' ? 9 : 17)
      for (let k = 0; k < 3; k++)
        image[(y * W + x) * 3 + k] = palette[i][k] * (1 - t) + palette[i + 1][k] * t + grain
    }
  }
  cache.set(type, image)
  return image
}

export function projector(size: number, surface: Surface, rings = surface === 'gas') {
  const texture = albedo(surface)
  const map = new Int32Array(size * size).fill(-1)
  const light = new Float32Array(size * size)
  const limb = new Float32Array(size * size)
  const tilt = 0.255,
    s = Math.sin(tilt),
    c = Math.cos(tilt)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const a = ((x + 0.5) / size) * 2 - 1,
        b = ((y + 0.5) / size) * 2 - 1,
        z = 1 - a * a - b * b
      if (z < 0) continue
      const f = Math.sqrt(z),
        i = y * size + x
      const horiz = a * c - b * s,
        vert = a * s + b * c
      const latitude = Math.asin(clamp(vert * 0.976 + f * 0.218, -1, 1)) / Math.PI + 0.5
      const lon = Math.atan2(horiz, f * 0.976 - vert * 0.218) / TAU + 0.5
      map[i] = clamp(Math.floor(latitude * H), 0, H - 1) * W + (Math.floor(lon * W) & (W - 1))
      const sun = -a * 0.74 - b * 0.47 + f * 0.465
      const stripe = Math.abs(vert - f * 0.245)
      const ringShadow =
        rings && vert > 0 ? clamp((stripe - 0.02) * 28, 0, 1) * clamp((0.22 - stripe) * 18, 0, 1) : 0
      light[i] = (0.075 + 0.98 * Math.pow(Math.max(0, sun + 0.09), 0.68)) * (1 - ringShadow * 0.22)
      limb[i] = Math.pow(1 - f, 3.2) * (0.3 + 0.7 * Math.max(0, sun))
    }
  return (pixels: Uint8ClampedArray, angle: number) => {
    const turn = Math.round((angle * W) / 360)
    for (let i = 0; i < map.length; i++) {
      const index = map[i]
      if (index === -1) continue
      const t = ((index & ~(W - 1)) + ((index + turn) & (W - 1))) * 3
      const glow = limb[i],
        sun = light[i],
        p = i * 4
      const local = surface === 'volcanic' && texture[t] > 195 ? Math.max(0.93, sun) : sun
      pixels[p] = texture[t] * local + glow * 121 + 6
      pixels[p + 1] = texture[t + 1] * local + glow * 140 + 5
      pixels[p + 2] = texture[t + 2] * local + glow * 184 + 17
      pixels[p + 3] = 255
    }
  }
}
export function paintRings(
  context: CanvasRenderingContext2D,
  radius: number,
  front: boolean,
  icy: boolean,
) {
  const rand = randomSource(190)
  context.save()
  context.rotate(-0.255)
  context.scale(1, 0.237)
  const gradient = context.createLinearGradient(-radius * 1.86, 0, radius * 1.86, 0)
  gradient.addColorStop(0, icy ? '#d4e9ff' : '#ffe5c7')
  gradient.addColorStop(0.42, icy ? '#94bafa' : '#f7bd91')
  gradient.addColorStop(0.65, icy ? '#667ec7' : '#c38176')
  gradient.addColorStop(1, icy ? '#7283c0' : '#dda784')
  context.strokeStyle = gradient
  const count = Math.round(clamp(radius * 1.32, 148, 860))
  for (let i = 0; i < count; i++) {
    const t = i / count
    const lit = 0.18 + rand() * 0.32 + 0.14 * Math.sin(41 * t) + 0.06 * Math.sin(182 * t)
    if ((t > 0.53 && t < 0.57) || (t > 0.873 && t < 0.895)) continue
    context.globalAlpha = clamp(
      lit * (t < 0.23 ? 0.21 : t < 0.53 ? 0.98 : t < 0.82 ? 0.68 : 0.19),
      0.014,
      1,
    )
    context.lineWidth = (radius / count) * 1.04
    context.beginPath()
    context.arc(0, 0, radius * (1.129 + t * 0.75), front ? 0 : Math.PI, front ? Math.PI : TAU)
    context.stroke()
  }
  context.restore()
}
