export const finishes = [
  {
    value: 'pearl',
    label: '珍珠白',
    color: 'linear-gradient(140deg,#f6f2eb,#c7bfb5)',
    light: '#faf9f5',
    shade: '#e4ded6',
  },
  {
    value: 'moss',
    label: '苔藓绿',
    color: 'linear-gradient(140deg,#a2ae9a,#475646)',
    light: '#f1f2ed',
    shade: '#c9d0c2',
  },
  {
    value: 'slate',
    label: '石墨黑',
    color: 'linear-gradient(140deg,#5c5e63,#222328)',
    light: '#f2f2f3',
    shade: '#c5c7cc',
  },
] as const
export const editions = [
  { value: 'solo', label: '标准版', price: 1699, detail: '耳机、充电线' },
  { value: 'travel', label: '旅行套装', price: 1899, detail: '另含硬壳收纳包和音频线' },
] as const
export type Finish = (typeof finishes)[number]['value']
export type Edition = (typeof editions)[number]['value']
export type Line = { finish: Finish; edition: Edition; units: number }
export const describe = (line: Line) => ({
  finish: finishes.find((option) => option.value === line.finish)!,
  edition: editions.find((option) => option.value === line.edition)!,
})
export function validBag(data: unknown): data is Line[] {
  return (
    Array.isArray(data) &&
    data.length <= finishes.length * editions.length &&
    data.every(
      (line, i) =>
        line &&
        typeof line === 'object' &&
        describe(line).finish &&
        describe(line).edition &&
        Number.isInteger(line.units) &&
        line.units > 0 &&
        line.units <= 9 &&
        data.findIndex((item) => item.finish === line.finish && item.edition === line.edition) === i,
    )
  )
}
export const lineId = (line: Line) => line.finish + '-' + line.edition
export function setUnits(cart: Line[], line: Line, raw: number) {
  const units = Math.min(9, Math.max(0, Math.round(raw)))
  const match = (x: Line) => lineId(x) === lineId(line)
  if (!units) return cart.filter((item) => !match(item))
  if (!cart.some(match)) return [...cart, { ...line, units }]
  return cart.map((item) => (match(item) ? { ...item, units } : item))
}
export function totals(lines: Line[]) {
  return lines.reduce(
    ({ count, cost }, item) => ({
      count: count + item.units,
      cost: cost + item.units * describe(item).edition.price,
    }),
    { count: 0, cost: 0 },
  )
}
