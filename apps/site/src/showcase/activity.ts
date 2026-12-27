export const kinds = ['户外跑步', '步行', '骑行', '瑜伽', '力量训练', '游泳'] as const
export const goals = { energy: 600, minutes: 60, steps: 10000 }
export type Metrics = typeof goals
export type Metric = keyof Metrics
export type Workout = Metrics & {
  id: string
  day: string
  kind: (typeof kinds)[number]
  note: string
  sample: boolean
}
export interface Logbook {
  goals: Metrics
  entries: Workout[]
  samples: boolean
}
export const metrics = [
  {
    key: 'energy',
    label: '活动消耗',
    unit: '千卡',
    color: '#6a4bf3',
    tint: '#ab97ff',
    max: 10000,
    by: 50,
  },
  {
    key: 'minutes',
    label: '运动时长',
    unit: '分钟',
    color: '#ff6048',
    tint: '#ffaca4',
    max: 1440,
    by: 5,
  },
  { key: 'steps', label: '步数', unit: '步', color: '#05a381', tint: '#53dbc1', max: 100000, by: 500 },
] as const
export const dayKey = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
export function calendar(end: Date, count = 84) {
  return Array.from(
    { length: count },
    (_, i) => new Date(end.getFullYear(), end.getMonth(), end.getDate() - count + 1 + i, 12),
  )
}
export function dayLabel(date: Date) {
  return date.getMonth() + 1 + '月' + date.getDate() + '日'
}
function hasMetrics(data: Metrics, min: number) {
  return metrics.every(
    ({ key, max }) => Number.isInteger(data[key]) && data[key] >= min && data[key] <= max,
  )
}
export function validLog(data: unknown): data is Logbook {
  if (!data || typeof data !== 'object') return false
  const book = data as Logbook
  return Boolean(
    book.goals &&
    hasMetrics(book.goals, 1) &&
    typeof book.samples === 'boolean' &&
    Array.isArray(book.entries) &&
    book.entries.every(
      (w) =>
        w &&
        hasMetrics(w, 0) &&
        w.minutes > 0 &&
        typeof w.id === 'string' &&
        typeof w.note === 'string' &&
        typeof w.sample === 'boolean' &&
        typeof w.day === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(w.day) &&
        kinds.includes(w.kind),
    ),
  )
}
export function sampleLog(end: Date): Logbook {
  const days = calendar(end)
  const entries: Workout[] = []
  days.forEach((date, i) => {
    const day = dayKey(date)
    function add(type: number, minutes: number, energy: number, steps: number) {
      entries.push({
        id: 'example-' + entries.length,
        day,
        kind: kinds[type],
        minutes,
        energy,
        steps,
        note: '',
        sample: true,
      })
    }
    if (i === days.length - 1) {
      add(1, 17, 114, 2742)
      add(0, 32, 368, 5680)
    } else {
      const t = Math.abs(Math.sin(i * 365.901 + 0.17))
      if (t < 0.12 && i < 75) return
      const minutes = 9 + Math.ceil((Math.sin(i * 5.3) + 1) * 22 + t * 17)
      const energy = 47 + Math.round(493 * t)
      add((i * 5 + 1) % 6, minutes, energy, Math.floor(5473 * (1 + Math.sin(i * 0.94))))
      if (i % 3 === 2) add(1, 12, 78, 1929)
    }
  })
  return { goals, samples: true, entries: entries.reverse() }
}
export function summarize(entries: Workout[], days: Date[], includeExamples: boolean) {
  const map = new Map<string, Workout[]>()
  for (const w of entries) {
    if (w.sample && !includeExamples) continue
    const group = map.get(w.day) ?? []
    group.push(w)
    map.set(w.day, group)
  }
  return days.map((date) => {
    const day = dayKey(date)
    const records = map.get(day) ?? []
    const totals = { energy: 0, minutes: 0, steps: 0 }
    for (const w of records) for (const { key } of metrics) totals[key] += w[key]
    return { day, date, records, ...totals }
  })
}
export function saveEntry(entries: Workout[], entry: Workout) {
  if (entries.some((w) => w.id === entry.id)) return entries.map((w) => (w.id === entry.id ? entry : w))
  return [entry, ...entries]
}
export function completion(current: Metrics, targets: Metrics) {
  return Math.round(
    (metrics.reduce((acc, { key }) => acc + Math.min(1, current[key] / targets[key]), 0) * 100) /
      metrics.length,
  )
}
