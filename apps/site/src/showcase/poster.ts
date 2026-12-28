import type { BezierCurve, GradientStop, TransformValue } from 'luma-kit-react'

export type Design = {
  title: string
  effect: 'wave' | 'arc' | 'stretch'
  layout: 0 | 1 | 2
  stops: GradientStop[]
  position: TransformValue
  curve: BezierCurve
}

function ink(colors: string[]) {
  return colors.map((color, i) => ({ color, offset: Math.round((100 * i) / (colors.length - 1)) }))
}
export const designs: Design[] = [
  {
    title: 'Flux',
    effect: 'wave',
    layout: 0,
    curve: [0.27, 0.05, 0.49, 1],
    position: { x: 50, y: 23, scale: 1, rotate: -6 },
    stops: ink(['#22155d', '#6d48fa', '#ff8671', '#fce182']),
  },
  {
    title: 'Orbit',
    effect: 'arc',
    layout: 1,
    curve: [0.53, -0.22, 0.38, 1.18],
    position: { x: 50, y: 46, scale: 1, rotate: 0 },
    stops: ink(['#6b38ee', '#196df9', '#41f7df', '#fffedc']),
  },
  {
    title: 'Echo',
    effect: 'stretch',
    layout: 2,
    curve: [0.5, 0.05, 0.2, 1],
    position: { x: 51, y: 69, scale: 1, rotate: -12 },
    stops: ink(['#621420', '#ff3715', '#ffbe4d', '#f8f3ae']),
  },
]
export const paper = ['#fbf5e8', '#11112a', '#ffe957']
export const inks = ['#1c1429', '#f8f4fa', '#260d1f']
export const frames = 120
export const seconds = 4

const cubic = (a: number, b: number, t: number) =>
  3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3
// A CSS timing curve maps the *x coordinate*, not the path parameter, to time.
export function ease([x1, y1, x2, y2]: BezierCurve, progress: number) {
  if (progress <= 0) return 0
  if (progress >= 1) return 1
  let lo = 0,
    hi = 1
  for (let i = 0; i < 17; i++) {
    const mid = (lo + hi) / 2
    if (cubic(x1, x2, mid) < progress) lo = mid
    else hi = mid
  }
  return cubic(y1, y2, (lo + hi) / 2)
}

const round = (x: number) => Number(x.toFixed(3))
export function ribbon(layout: number, t: number, progress: number) {
  const phase = progress * Math.PI * 2
  const a = t * Math.PI * 2
  let x: number, y: number, angle: number, width: number, height: number
  switch (layout) {
    case 1:
      x = 400 + 268 * Math.sin(a)
      y = 510 - 321 * Math.cos(a)
      angle = t * 360 + 27 * Math.cos(phase + a)
      width = 1.08 + 0.43 * Math.cos(a * 2 + phase)
      height = 0.48 + 0.25 * Math.cos(a * 3 - phase)
      break
    case 2:
      x = 400 + 129 * Math.sin(phase + 3 * t)
      y = 20 + t * 947
      angle = -19 + 14 * Math.cos(a + phase)
      width = 1.87 + 0.54 * Math.cos(phase + a * 1.6)
      height = 0.39 + 0.22 * Math.sin(a - phase)
      break
    default:
      x = -8 + t * 900 + 28 * Math.sin(phase + a)
      y = 660 + 131 * Math.sin(6 * t + 0.37 + phase)
      angle = 43 - 155 * t + 19 * Math.sin(a + phase)
      width = 1.3 + 0.32 * Math.cos(a + phase)
      height = 0.5 + 0.27 * Math.cos(1.4 * a + phase)
  }
  return (
    'translate(' +
    round(x) +
    'px,' +
    round(y) +
    'px) rotate(' +
    round(angle) +
    'deg) scale(' +
    round(width) +
    ',' +
    round(height) +
    ')'
  )
}
