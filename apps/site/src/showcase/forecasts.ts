export const places = [
  {
    name: ['晴屿湾', 'Sola Bay'],
    coords: '34° 07′ N   132° 59′ E',
    high: 24,
    low: 15,
    rise: 5.5,
    set: 18.75,
    scene: 'coast',
    conditions: ['clear', 'cloudy', 'rain'],
    speed: 15,
  },
  {
    name: ['白桦岭', 'Birch Pass'],
    coords: '46° 21′ N   08° 11′ E',
    high: 1,
    low: -8,
    rise: 7.25,
    set: 17.5,
    scene: 'alpine',
    conditions: ['snow', 'clear', 'cloudy'],
    speed: 23,
  },
  {
    name: ['雾港', 'Mist Harbor'],
    coords: '55° 18′ N   05° 35′ W',
    high: 14,
    low: 7,
    rise: 6.25,
    set: 19.75,
    scene: 'coast',
    conditions: ['rain', 'cloudy', 'clear'],
    speed: 29,
  },
] as const
export type WindowPlan = { place: number; day: number; range: readonly [number, number] }
export const names = {
  clear: ['晴', 'Clear'],
  cloudy: ['多云', 'Cloudy'],
  rain: ['阵雨', 'Showers'],
  snow: ['小雪', 'Light snow'],
} as const
export const time = (hour: number) =>
  String(Math.floor(hour)).padStart(2, '0') + ':' + String(Math.round((hour % 1) * 60)).padStart(2, '0')
export function forecast(place: number, day: number) {
  const p = places[place],
    condition = p.conditions[day]
  const shift = condition === 'clear' ? 2 : condition === 'snow' ? -1 : condition === 'cloudy' ? 0 : -2
  const temperatures = Array.from({ length: 25 }, (_, hour) =>
    Math.round(
      p.low + shift + (p.high - p.low) * (0.5 + 0.5 * Math.cos(((hour - 15 - day) * Math.PI) / 12)),
    ),
  )
  const wind = Array.from({ length: 8 }, (_, i) =>
    Math.round(p.speed * (0.38 + 0.6 * Math.cos((place * 2 + day - i + 1) * 0.46) ** 4)),
  )
  const probability = { rain: 85, clear: 4, snow: 68, cloudy: 26 }[condition]
  return { temperatures, wind, condition, probability }
}
export function meanInRange(t: number[], range: readonly [number, number]) {
  const samples = t.slice(range[0], range[1] + 1)
  return Math.round(samples.reduce((sum, x) => sum + x, 0) / samples.length)
}
export function isWindow(v: unknown): v is WindowPlan {
  if (!v || typeof v !== 'object') return false
  const { place, day, range } = v as WindowPlan
  return (
    !!places[place] &&
    Number.isInteger(place) &&
    Number.isInteger(day) &&
    day >= 0 &&
    day <= 2 &&
    Array.isArray(range) &&
    range.length === 2 &&
    range.every((n) => Number.isInteger(n) && n >= 0 && n <= 24) &&
    range[0] <= range[1]
  )
}
export function isPlan(v: unknown): v is WindowPlan[] {
  return Array.isArray(v) && v.length <= 12 && v.every(isWindow)
}
export const identifier = (v: WindowPlan) => [v.place, v.day, ...v.range].join('-')
