// Fictional relief shared by the map and the elevation cross section.
export const trails = [
  {
    title: ['赤铜山口', 'Copper Pass'],
    region: ['高岭线', 'High country'],
    distance: 12.8,
    minutes: 255,
    track: [
      [9, 74],
      [14, 67],
      [19, 67],
      [22, 59],
      [30, 58],
      [33, 51],
      [31, 44],
      [35, 40],
      [42, 42],
      [47, 35],
      [49, 24],
      [54, 18],
      [60, 21],
      [59, 30],
      [67, 36],
      [69, 42],
      [66, 51],
      [70, 57],
      [77, 53],
      [81, 57],
      [89, 50],
    ],
  },
  {
    title: ['镜湖环线', 'Mirror Lake'],
    region: ['湖畔线', 'Lake district'],
    distance: 8.4,
    minutes: 140,
    track: [
      [38, 86],
      [32, 79],
      [34, 70],
      [42, 65],
      [40, 59],
      [46, 52],
      [52, 56],
      [57, 54],
      [63, 59],
      [63, 66],
      [67, 70],
      [62, 79],
      [54, 81],
      [50, 86],
      [44, 83],
      [38, 86],
    ],
  },
  {
    title: ['雪松山脊', 'Cedar Ridge'],
    region: ['林间线', 'Forest trail'],
    distance: 15.2,
    minutes: 315,
    track: [
      [10, 26],
      [16, 31],
      [22, 24],
      [26, 25],
      [33, 16],
      [42, 19],
      [38, 28],
      [41, 36],
      [52, 39],
      [52, 46],
      [61, 48],
      [68, 41],
      [72, 32],
      [81, 28],
      [85, 35],
      [90, 33],
      [88, 16],
    ],
  },
].map((trail) => ({ ...trail, points: trail.track.map(([x, y]) => ({ x, y })) }))

export function relief(x: number, y: number) {
  const hill = (a: number, b: number, w: number, h: number) =>
    Math.exp(-(((x - a) / w) ** 2 + ((y - b) / h) ** 2))
  return (
    0.24 +
    0.88 * hill(55, 14, 23, 32) +
    0.73 * hill(12, 12, 19, 25) +
    0.64 * hill(86, 76, 21, 37) +
    0.51 * hill(18, 90, 15, 30) +
    0.59 * hill(94, 4, 13, 18) -
    0.55 * hill(51, 69, 13, 10) -
    0.25 * hill(74, 24, 14, 22) +
    0.12 * Math.sin(x * 0.12 + y * 0.06) * Math.cos(y * 0.16 - x * 0.026) +
    0.037 * Math.sin((x + y) * 0.32) * Math.cos((y - x) * 0.19) +
    0.019 * Math.cos(x * 0.69 + y * 0.09) * Math.sin(y * 0.49) +
    0.008 * Math.sin(x * 0.97 + y * 0.25) * Math.cos(y * 1.13)
  )
}
export const elevation = (x: number, y: number) => Math.round(830 + Math.max(0, relief(x, y)) * 835)
export function samples(points: { x: number; y: number }[]) {
  const spans = points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, (p.y - points[i].y) * 0.69))
  const length = spans.reduce((s, n) => s + n, 0)
  const values = Array.from({ length: 121 }, (_, i) => {
    let d = (i / 120) * length,
      k = 0
    while (k < spans.length - 1 && d > spans[k]) {
      d -= spans[k]
      k++
    }
    const a = points[k],
      b = points[k + 1],
      f = d / spans[k]
    return elevation(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f)
  })
  const ascent = values.slice(1).reduce((s, v, i) => s + Math.max(0, v - values[i]), 0)
  return { values, ascent }
}
export interface Trip {
  route: number
  time: string
  pace: number
}
export const validTrips = (items: unknown): items is Trip[] =>
  Array.isArray(items) &&
  items.length <= 12 &&
  items.every(
    (item, i) =>
      item &&
      Number.isInteger(item.route) &&
      trails[item.route] &&
      typeof item.time === 'string' &&
      /^([01]\d|2[0-3]):[0-5][05]$/.test(item.time) &&
      Number.isInteger(item.pace) &&
      item.pace >= 70 &&
      item.pace <= 150 &&
      items.findIndex(
        (p) => p?.route === item.route && p?.time === item.time && p?.pace === item.pace,
      ) === i,
  )
export function clock(time: string, minutes: number) {
  const [h, m] = time.split(':').map(Number),
    n = h * 60 + m + Math.round(minutes)
  const digits = (v: number) => String(v).padStart(2, '0')
  return digits(Math.floor(n / 60) % 24) + ':' + digits(n % 60) + (n >= 1440 ? ' +1' : '')
}
