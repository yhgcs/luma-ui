export const bakes = [
  {
    title: ['蜂蜜牛角包', 'Honey crescents'],
    name: ['牛角包', 'Crescent'],
    servings: 6,
    materials: [
      ['面粉', 'Flour', 300],
      ['牛奶', 'Milk', 160],
      ['蜂蜜', 'Honey', 24],
      ['黄油', 'Butter', 84],
      ['酵母', 'Yeast', 6],
      ['盐', 'Salt', 5],
    ],
    stages: [
      ['混合面团', 'Mix dough', 15],
      ['基础发酵', 'First rise', 60],
      ['擀开卷起', 'Roll and shape', 20],
      ['最后醒发', 'Proof', 40],
      ['烘烤', 'Bake', 18],
    ],
  },
  {
    title: ['麦香乡村面包', 'Country loaf'],
    name: ['乡村面包', 'Loaf'],
    servings: 1,
    materials: [
      ['高筋面粉', 'Strong flour', 390],
      ['全麦粉', 'Whole wheat', 60],
      ['水', 'Water', 320],
      ['酵母', 'Yeast', 4],
      ['盐', 'Salt', 8],
    ],
    stages: [
      ['混合面团', 'Mix dough', 20],
      ['静置折叠', 'Rest and fold', 90],
      ['整形', 'Shape', 15],
      ['二次发酵', 'Proof', 50],
      ['烘烤', 'Bake', 38],
    ],
  },
  {
    title: ['迷迭香佛卡夏', 'Rosemary focaccia'],
    name: ['佛卡夏', 'Focaccia'],
    servings: 4,
    materials: [
      ['面粉', 'Flour', 400],
      ['水', 'Water', 300],
      ['橄榄油', 'Olive oil', 36],
      ['迷迭香', 'Rosemary', 4],
      ['酵母', 'Yeast', 5],
      ['盐', 'Salt', 8],
    ],
    stages: [
      ['混合面团', 'Mix dough', 10],
      ['静置折叠', 'Rest and fold', 75],
      ['入盘铺开', 'Spread in pan', 10],
      ['最后醒发', 'Proof', 35],
      ['烘烤', 'Bake', 24],
    ],
  },
] as const
export type BakingPlan = {
  recipe: number
  amount: number
  finish: string
  checked: number[]
  step: number
  remaining: number
  deadline: number
  done: boolean
}
export function fresh(recipe: number): BakingPlan {
  return {
    recipe,
    amount: bakes[recipe].servings,
    finish: '16:00',
    checked: [],
    step: 0,
    remaining: bakes[recipe].stages[0][2] * 60,
    deadline: 0,
    done: false,
  }
}
export function schedule(recipe: number, finish: string) {
  const [hours, minutes] = finish.split(':').map(Number)
  const steps = bakes[recipe].stages
  const total = steps.reduce((sum, s) => sum + s[2], 0)
  let start = hours * 60 + minutes - total
  return steps.map(([zh, en, n]) => {
    const offset = start
    const local = (start + 1440) % 1440
    start += n
    return {
      label: [zh, en],
      minutes: n,
      previous: offset < 0,
      clock: String(Math.floor(local / 60)).padStart(2, '0') + ':' + String(local % 60).padStart(2, '0'),
    }
  })
}
export function remaining(p: BakingPlan, now: number) {
  return p.deadline ? Math.max(0, Math.ceil((p.deadline - now) / 1000)) : p.remaining
}
export function atStep(plan: BakingPlan, step: number): BakingPlan {
  return { ...plan, step, remaining: bakes[plan.recipe].stages[step][2] * 60, deadline: 0, done: false }
}
export function isBake(data: unknown): data is BakingPlan {
  if (!data || typeof data !== 'object') return false
  const b = data as BakingPlan
  const r = bakes[b.recipe]
  return (
    !!r &&
    Number.isInteger(b.recipe) &&
    Number.isInteger(b.amount) &&
    b.amount >= 1 &&
    b.amount <= 24 &&
    typeof b.finish === 'string' &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(b.finish) &&
    Array.isArray(b.checked) &&
    b.checked.length <= r.materials.length &&
    b.checked.every((n) => Number.isInteger(n) && !!r.materials[n]) &&
    new Set(b.checked).size === b.checked.length &&
    Number.isInteger(b.step) &&
    !!r.stages[b.step] &&
    Number.isInteger(b.remaining) &&
    b.remaining >= 0 &&
    b.remaining <= r.stages[b.step][2] * 60 &&
    Number.isSafeInteger(b.deadline) &&
    b.deadline >= 0 &&
    typeof b.done === 'boolean'
  )
}
