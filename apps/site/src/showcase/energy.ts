export const devices = [
  { name: ['空调', 'Climate'], power: 1600, color: '#4a59de' },
  { name: ['照明', 'Lighting'], power: 520, color: '#06a489' },
  { name: ['工作站', 'Desks'], power: 1130, color: '#f49347' },
  { name: ['充电桩', 'EV dock'], power: 2200, color: '#b080e5' },
  { name: ['服务器', 'Servers'], power: 410, color: '#4099dd' },
] as const
export const sources = [
  { name: ['光伏', 'Solar'], color: '#00a688' },
  { name: ['储能', 'Storage'], color: '#9974db' },
  { name: ['电网', 'Grid'], color: '#4d6ce1' },
] as const
export const scenarios = [
  { name: ['工作日', 'Workday'], hours: [8, 10, 9, 3, 24], solar: 21, battery: 7 },
  { name: ['周末', 'Weekend'], hours: [4, 5, 0, 6, 24], solar: 14, battery: 0 },
  { name: ['夜班', 'Night shift'], hours: [9, 11, 8, 0, 24], solar: 0, battery: 14 },
]
export type Energy = { mode: number; hours: number[]; solar: number; battery: number; rate: number }
export function setup(mode: number, rate = 26): Energy {
  const { hours, solar, battery } = scenarios[mode]
  return { mode, rate, solar, battery, hours: hours.slice() }
}
export function isEnergy(data: unknown): data is Energy {
  if (!data || typeof data !== 'object') return false
  const { mode, rate, solar, battery, hours } = data as Energy
  const valid = (n: number, limit: number) => Number.isInteger(n) && n >= 0 && n <= limit
  return (
    valid(mode, 2) &&
    valid(rate, 80) &&
    valid(solar, 60) &&
    valid(battery, 30) &&
    Array.isArray(hours) &&
    hours.length === devices.length &&
    hours.every((n) => valid(n, 24))
  )
}

// Allocate integer watt-hours to keep both sides of the flow identical.
export function simulate(input: Energy, en = false) {
  const k = Number(en)
  const demand = devices.map((item, i) => item.power * input.hours[i])
  const total = demand.reduce((a, b) => a + b, 0)
  const solar = Math.min(total, input.solar * 1000)
  const storage = Math.min(total - solar, input.battery * 1000)
  const grid = total - storage - solar
  const available = [solar, storage, grid]
  const left = available.slice()
  const links: {
    id: string
    source: string
    target: string
    value: number
    color: string
    targetColor: string
  }[] = []
  const rows = devices.map((d, i) => {
    let unmet = demand[i]
    const id = String(i),
      label = d.name[k]
    const used = left.map((power, j) => {
      const share = Math.min(power, unmet)
      unmet -= share
      left[j] -= share
      if (share > 0)
        links.push({
          id: j + '-' + i,
          source: sources[j].name[k],
          target: label,
          value: share / 1000,
          color: sources[j].color,
          targetColor: d.color,
        })
      return share
    })
    return {
      id,
      label,
      hours: input.hours[i],
      value: demand[i] / 1000,
      cost: ((used[2] / 1000) * input.rate) / 100,
      color: d.color,
      used: used.map((n) => n / 1000),
    }
  })
  return {
    links,
    rows,
    available: available.map((n) => n / 1000),
    total: total / 1000,
    cost: ((grid / 1000) * input.rate) / 100,
    share: total ? Math.round((1 - grid / total) * 100) : 0,
  }
}
export function csv(input: Energy, en: boolean) {
  const header = en
    ? ['Device', 'Hours', 'Energy (kWh)', 'Solar', 'Storage', 'Grid', 'Cost (USD)']
    : ['设备', '时长', '用电量 (kWh)', '光伏', '储能', '电网', '电费 (USD)']
  return (
    '\uFEFF' +
    [
      header,
      ...simulate(input, en).rows.map((r) => [r.label, r.hours, r.value, ...r.used, r.cost.toFixed(4)]),
    ]
      .map((row) => row.join(','))
      .join('\r\n') +
    '\r\n'
  )
}
