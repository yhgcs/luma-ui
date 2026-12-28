export const stations = [
  { zh: '菲利苏尔', en: 'Filisur', code: 'FIL', minutes: 64, fare: 28 },
  { zh: '贝尔金', en: 'Bergün', code: 'BRG', minutes: 88, fare: 39 },
  { zh: '萨梅丹', en: 'Samedan', code: 'SAM', minutes: 122, fare: 57 },
  { zh: '蒂拉诺', en: 'Tirano', code: 'TIR', minutes: 248, fare: 96 },
] as const
export const departures = [
  6 * 60 + 25,
  8 * 60 + 12,
  9 * 60 + 44,
  11 * 60 + 24,
  13 * 60 + 20,
  16 * 60 + 8,
  18 * 60 + 30,
]
export const rows = Array.from({ length: 5 }, (_, i) =>
  ['A', 'B', null, 'C', 'D'].map((s) => (s ? String(i + 1) + s : null)),
)

export interface Ticket {
  id: string
  day: string
  destination: number
  departure: number
  seats: string[]
}

const pad = (n: number) => String(n).padStart(2, '0')
export const clock = (minutes: number) => pad(Math.floor(minutes / 60)) + ':' + pad(minutes % 60)
export const number = (index: number) => 'AL ' + (821 + index * 2)
export const total = (ticket: Pick<Ticket, 'destination' | 'seats'>) =>
  stations[ticket.destination].fare * ticket.seats.length

export function nextDates(start: Date, days = 14) {
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1 + i, 12)
    const key = [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-')
    return { date: d, key }
  })
}

export function validTickets(value: unknown): value is Ticket[] {
  return (
    Array.isArray(value) &&
    new Set(value.map((t) => t?.id)).size === value.length &&
    value.every(
      (t) =>
        t &&
        typeof t.id === 'string' &&
        /^AL-\d+$/.test(t.id) &&
        typeof t.day === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(t.day) &&
        new Date(t.day + 'T12:00:00').getDate() === Number(t.day.slice(-2)) &&
        Number.isInteger(t.departure) &&
        departures[t.departure] !== undefined &&
        Number.isInteger(t.destination) &&
        stations[t.destination] !== undefined &&
        Array.isArray(t.seats) &&
        t.seats.length >= 1 &&
        t.seats.length <= 4 &&
        new Set(t.seats).size === t.seats.length &&
        t.seats.every((seat: unknown) => typeof seat === 'string' && rows.flat().includes(seat)),
    )
  )
}

// A consistent sample load per service. All destinations share the same origin.
export function occupied(tickets: Ticket[], day: string, departure: number) {
  const blocked = rows
    .flat()
    .filter(
      (seat, i): seat is string =>
        !!seat && (i * 37 + Number(day.slice(-2)) * 5 + departure * 13) % 19 < 4,
    )
  return [
    ...blocked,
    ...tickets.filter((t) => t.day === day && t.departure === departure).flatMap((t) => t.seats),
  ]
}
