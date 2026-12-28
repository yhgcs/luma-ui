export const flavors = [
  { label: ['西柚', 'Grapefruit'], color: '#ff4d63', sky: '#ffccc2', accent: '#bc2438' },
  { label: ['香橙', 'Orange'], color: '#ff950d', sky: '#ffe99e', accent: '#97400b' },
  { label: ['青提', 'Muscat'], color: '#83cb33', sky: '#dff491', accent: '#306025' },
  { label: ['蓝莓', 'Blueberry'], color: '#9262ee', sky: '#d4cbff', accent: '#6632aa' },
]
export const toppings = [
  ['冰块', 'Ice'],
  ['柠檬', 'Lemon'],
  ['薄荷', 'Mint'],
  ['樱桃', 'Cherry'],
]
export interface Mix {
  flavor: number
  volume: number
  strength: number
  extras: string[]
}
export type Recipe = Mix & { name: string; id: string }
export const original: Mix = { flavor: 0, volume: 410, strength: 30, extras: ['0', '1', '2'] }
export function parts(m: Mix) {
  const juice = Math.round((m.volume * m.strength) / 100)
  return { juice, water: m.volume - juice }
}
export function validRecipes(v: unknown): v is Recipe[] {
  return (
    Array.isArray(v) &&
    v.length <= 24 &&
    new Set(v.map((s) => s?.id)).size === v.length &&
    v.every(
      (s) =>
        s &&
        typeof s.id === 'string' &&
        s.id &&
        typeof s.name === 'string' &&
        s.name.trim() &&
        s.name.length <= 32 &&
        Number.isInteger(s.flavor) &&
        flavors[s.flavor] &&
        Number.isInteger(s.volume) &&
        s.volume >= 180 &&
        s.volume <= 480 &&
        Number.isInteger(s.strength) &&
        s.strength >= 10 &&
        s.strength <= 70 &&
        Array.isArray(s.extras) &&
        s.extras.length <= 4 &&
        new Set(s.extras).size === s.extras.length &&
        s.extras.every((v: unknown) => typeof v === 'string' && /^[0-3]$/.test(v)),
    )
  )
}
export function remix(i: number): Mix {
  const extras = toppings.map((_, n) => String(n)).filter(() => Math.random() > 0.35)
  return {
    flavor: (i + 1 + Math.floor(Math.random() * 3)) % 4,
    volume: 300 + Math.floor(Math.random() * 18) * 10,
    strength: 15 + Math.floor(Math.random() * 10) * 5,
    extras,
  }
}
