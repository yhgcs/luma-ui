export const finishes = [
  [
    { name: ['香槟金', 'Champagne'], color: '#d8af79', cost: 260 },
    { name: ['雾银', 'Brushed silver'], color: '#c4c9cd', cost: 0 },
    { name: ['钛黑', 'Carbon'], color: '#56565b', cost: 180 },
    { name: ['玫瑰金', 'Rose gold'], color: '#dfa28a', cost: 330 },
  ],
  [
    { name: ['孔雀绿', 'Lagoon'], color: '#123f3d', cost: 120 },
    { name: ['瓷白', 'Porcelain'], color: '#eee5d1', cost: 60 },
    { name: ['夜航蓝', 'Midnight'], color: '#14294a', cost: 80 },
    { name: ['烟褐', 'Smoked umber'], color: '#44241e', cost: 0 },
  ],
  [
    { name: ['栗棕', 'Chestnut'], color: '#703b26', cost: 0 },
    { name: ['岩黑', 'Onyx'], color: '#242427', cost: 70 },
    { name: ['海松', 'Pine'], color: '#254138', cost: 80 },
    { name: ['暖沙', 'Sand'], color: '#be9764', cost: 95 },
  ],
] as const
export type Build = { case: number; dial: number; strap: number }
export const standard: Build = { case: 0, dial: 0, strap: 0 }
export const partNames = ['case', 'dial', 'strap'] as const
export const code = (b: Build) => 'A38 · ' + partNames.map((k) => b[k] + 1).join('')
export const price = (b: Build) => partNames.reduce((total, k, i) => total + finishes[i][b[k]].cost, 1240)
export const colors = (b: Build) => partNames.map((k, i) => finishes[i][b[k]].color)
export function builds(items: unknown): items is Build[] {
  return (
    Array.isArray(items) &&
    items.length <= 12 &&
    items.every(
      (item) =>
        item &&
        partNames.every(
          (k, i) => Number.isInteger(item[k]) && item[k] >= 0 && item[k] < finishes[i].length,
        ),
    )
  )
}
