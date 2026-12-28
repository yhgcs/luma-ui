export const films = [
  {
    title: ['漫长的午后', 'An Endless Noon'],
    by: 'Iris Lane',
    length: 42,
    place: 1,
    kind: ['剧情', 'Drama'],
    text: [
      '一栋从不投下影子的公寓。两个邻居在楼梯间交换彼此的午后。',
      'In an apartment block that casts no shadow, two neighbors meet on the stairs to trade afternoons.',
    ],
  },
  {
    title: ['蓝色频率', 'Blue Frequencies'],
    by: 'Noa Venn',
    length: 30,
    place: 2,
    kind: ['实验', 'Experimental'],
    text: [
      '失踪电台的最后一段声音，变成一座城市的抽象肖像。',
      'The final signal from a vanished station becomes an abstract portrait of a city.',
    ],
  },
  {
    title: ['在风里计数', 'Counting Wind'],
    by: 'Sol Keene',
    length: 28,
    place: 3,
    kind: ['纪录', 'Documentary'],
    text: [
      '海岛上唯一的气象观测员，把风的足迹画进一本手账。',
      'An island weather keeper records the passing wind in the pages of a sketchbook.',
    ],
  },
  {
    title: ['楼梯向北', 'Northbound Stairs'],
    by: 'Mia Kato',
    length: 39,
    place: 1,
    kind: ['动画', 'Animation'],
    text: [
      '一位信使沿着旋转的楼梯穿行，寻找一扇会移动的门。',
      'A courier follows a spiral staircase in search of a door that never stays put.',
    ],
  },
  {
    title: ['橙色公路', 'Citrus Highway'],
    by: 'Leo Reis',
    length: 33,
    place: 3,
    kind: ['剧情', 'Drama'],
    text: [
      '最后一辆夜班车，两位陌生人，一条突然拐弯的公路。',
      'Two strangers on the last night bus reach an unexpected bend in the highway.',
    ],
  },
  {
    title: ['退潮以后', 'After the Ebb'],
    by: 'Rae Sun',
    length: 26,
    place: 2,
    kind: ['纪录', 'Documentary'],
    text: [
      '退潮时出现的石头小路，只够人们走到一半。',
      'A stone path appears at low tide, just long enough to take its walkers halfway.',
    ],
  },
] as const
export const dates = ['20270521', '20270522', '20270523']
export const hours = [630, 650, 810, 905, 920, 1125]
export function screening(day: number, slot: number) {
  const n = (slot + day * 2) % films.length
  const film = films[n]
  const start = hours[slot] + day * 15
  return { id: day + '-' + slot, day, slot, n, film, start, end: start + film.length }
}
export type Session = ReturnType<typeof screening>
export const shows = dates.flatMap((_, i) => films.map((_, j) => screening(i, j)))
export const slotTime = (n: number) =>
  String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0')
export function clashes(a: Session, b: Session) {
  return a.id !== b.id && a.day === b.day && a.start < b.end && b.start < a.end
}
export function isItinerary(data: unknown): data is string[] {
  if (!Array.isArray(data) || data.length > shows.length || new Set(data).size !== data.length)
    return false
  const chosen = shows.filter((s) => data.includes(s.id))
  return chosen.length === data.length && chosen.every((a) => !chosen.some((b) => clashes(a, b)))
}
export function calendar(sessions: Session[], en: boolean, now: Date) {
  const stamp = now.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
  const text = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'CALSCALE:GREGORIAN',
    'PRODID:-//Luma UI//Kino Demo//EN',
  ]
  for (const s of sessions) {
    const date = dates[s.day] + 'T'
    const instant = (n: number) => date + slotTime(n).replace(':', '') + '00Z'
    text.push(
      'BEGIN:VEVENT',
      'UID:kino-2027-' + s.id + '@luma.invalid',
      'DTSTAMP:' + stamp,
      'DTSTART:' + instant(s.start),
      'DTEND:' + instant(s.end),
      'SUMMARY:KINO [DEMO] - ' + s.film.title[Number(en)],
      'LOCATION:Kino ' + s.film.place,
      'END:VEVENT',
    )
  }
  return [...text, 'END:VCALENDAR', ''].join('\r\n')
}
