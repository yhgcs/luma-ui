export interface Task {
  id: string
  title: string
  sample?: number
  day: string
  time: string
  done: boolean
  group: number
}
const names = [
  ['晨间慢跑', 'Morning run'],
  ['整理灵感板', 'Collect visual references'],
  ['设计评审', 'Design review'],
  ['编辑样片', 'Edit the photo series'],
  ['去书店', 'Explore a bookshop'],
  ['一周回顾', 'Weekly reflection'],
  ['更新作品集', 'Update portfolio'],
  ['准备拍摄清单', 'Write the shot list'],
  ['整理工作室', 'Tidy the studio'],
  ['和朋友吃午饭', 'Lunch with friends'],
  ['公园散步', 'Walk in the park'],
  ['挑选印刷纸张', 'Choose paper samples'],
]
export const groups = [
  ['个人', 'Personal'],
  ['创意', 'Creative'],
  ['工作', 'Work'],
  ['生活', 'Life'],
]
export function titleOf(task: Task, en: boolean) {
  return task.sample === undefined ? task.title : names[task.sample][Number(en)]
}

export function dateKey(d: Date) {
  return [
    String(d.getFullYear()).padStart(4, '0'),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
export function dateOf(key: string) {
  return new Date(key + 'T12:00:00')
}
export function offset(d: Date, by: number) {
  const next = new Date(d)
  next.setHours(12, 0, 0, 0)
  next.setDate(next.getDate() + by)
  return next
}
export function week(date: Date) {
  return Array.from({ length: 7 }, (_, i) => offset(date, i - ((date.getDay() + 6) % 7)))
}
export function sampleTasks(today: Date) {
  const times = ['07:30', '09:15', '11:00', '14:30', '18:00', '20:00']
  const counts = [4, 6, 3, 5, 3, 2, 1]
  const tasks: Task[] = []
  for (const [i, date] of week(today).entries()) {
    const current = dateKey(date) === dateKey(today)
    for (let j = 0; j < (current ? 5 : counts[i]); j++) {
      const sample = current ? j : (j + i * 3 + 2) % names.length
      tasks.push({
        id: 'sample-' + i + '-' + j,
        sample,
        title: '',
        time: times[j],
        day: dateKey(date),
        group: [0, 1, 2, 1, 3, 2, 1, 2, 2, 3, 0, 1][sample],
        done: current ? j < 2 : date < today && j !== 4,
      })
    }
  }
  return tasks
}

export function validTasks(value: unknown): value is Task[] {
  return (
    Array.isArray(value) &&
    new Set(value.map((t) => t?.id)).size === value.length &&
    value.every(
      (t) =>
        t &&
        typeof t.id === 'string' &&
        t.id.length > 0 &&
        typeof t.title === 'string' &&
        t.title.length <= 100 &&
        (t.sample === undefined ? !!t.title.trim() : Number.isInteger(t.sample) && !!names[t.sample]) &&
        typeof t.day === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(t.day) &&
        dateKey(dateOf(t.day)) === t.day &&
        typeof t.time === 'string' &&
        (t.time === '' || /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t.time)) &&
        typeof t.done === 'boolean' &&
        Number.isInteger(t.group) &&
        !!groups[t.group],
    )
  )
}

export function reorder(tasks: Task[], day: string, ids: string[]) {
  const slots = new Map(tasks.filter((t) => t.day === day).map((t) => [t.id, t]))
  if (ids.length !== slots.size || new Set(ids).size !== ids.length || ids.some((id) => !slots.has(id)))
    return tasks
  let i = 0
  return tasks.map((t) => (t.day === day ? slots.get(ids[i++])! : t))
}
