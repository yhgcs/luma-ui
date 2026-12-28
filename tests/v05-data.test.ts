import { it, expect, describe } from 'vitest'
import { standard, code, price, builds, partNames } from '../apps/site/src/showcase/caliber'
import { forecast, meanInRange, time, isPlan, places } from '../apps/site/src/showcase/forecasts'
import { linesForCard } from '../apps/site/src/showcase/postcardExport'
import { animation, frameChange, shift, starter, validBook } from '../apps/site/src/showcase/sprites'
import { calendar, clashes, shows, isItinerary } from '../apps/site/src/showcase/festival'
import { isEnergy, setup, simulate, csv } from '../apps/site/src/showcase/energy'
import { schedule, fresh, atStep, remaining, isBake, bakes } from '../apps/site/src/showcase/baking'
import { cases } from '../apps/site/src/showcase/cases'
import { catalog, additions } from '../apps/site/src/catalog'

describe('Luma UI 0.5.0', () => {
  it('ships exactly 100 unique components, links each addition from a new app and preserves 20 distinct routes', () => {
    expect(new Set(catalog.map((item) => item.name)).size).toEqual(100)
    expect(new Set(catalog.map((item) => item.url)).size).toEqual(100)
    expect(additions.size).toEqual(20)
    expect(cases).toHaveLength(20)
    expect(new Set(cases.map((item) => item.id)).size).toBe(20)
    const linked = new Set<string>(cases.slice(0, 7).flatMap((item) => [...item.components]))
    for (const name of additions) expect(linked.has(name), name).toBe(true)
  })
  it('keeps price and configuration codes unique by selection', () => {
    expect(price(standard)).toBe(1620)
    const codes = new Set<string>()
    for (let i = 0; i < 64; i++) {
      const watch = { case: i % 4, dial: Math.floor(i / 4) % 4, strap: Math.floor(i / 16) }
      codes.add(code(watch))
      expect(builds([watch])).toBe(true)
      expect(price(watch)).toBeGreaterThanOrEqual(1240)
    }
    expect(codes.size).toBe(64)
    for (const k of partNames) expect(builds([{ ...standard, [k]: 4 }])).toBe(false)
    expect(builds(new Array(13).fill(standard))).toBe(false)
  })
  it('keeps forecast values and locations defined through the last selectable hour', () => {
    expect(time(17.75)).toBe('17:45')
    expect(time(24)).toBe('24:00')
    places.forEach((_, place) => {
      for (let day = 0; day < 3; day++) {
        const { wind, temperatures } = forecast(place, day)
        expect(wind).toHaveLength(8)
        expect(temperatures).toHaveLength(25)
        expect(meanInRange(temperatures, [24, 24])).toBe(temperatures[24])
        expect(isPlan([{ place, day, range: [22, 24] }])).toBe(true)
        expect(isPlan([{ place, day, range: [24, 23] }])).toBe(false)
      }
    })
    expect(meanInRange([2, 4, 6, 8], [1, 3])).toBe(6)
    expect(isPlan([{ place: 3, day: 0, range: [2, 4] }])).toBe(false)
  })
  it('preserves card line breaks and surrogate pairs and signals overflow before export', () => {
    expect(linesForCard('Dear\n\nTraveler')).toEqual(['Dear', '', 'Traveler'])
    expect(linesForCard('☀️🌊'.repeat(20)).join('')).toBe('☀️🌊'.repeat(20))
    expect(linesForCard('海'.repeat(81)).length).toBeGreaterThan(4)
    expect(linesForCard('')).toEqual([''])
  })
  it('wraps the entire sprite, keeps frame boundaries and validates exports against the palette', () => {
    const a = starter.frames[0]
    expect(shift(shift(a, 'up'), 'down')).toEqual(a)
    expect(shift(shift(a, 'right'), 'left')).toEqual(a)
    const copied = frameChange(starter, 'copy')
    expect(copied.index).toBe(1)
    expect(copied.frames[1]).toEqual(a)
    const more = frameChange(copied, 'add')
    expect(more.frames[2].every((x) => !x)).toBe(true)
    let b = more
    for (let i = 0; i < 20; i++) b = frameChange(b, 'add')
    expect(b.frames).toHaveLength(12)
    expect(validBook(b)).toBe(true)
    for (let i = 0; i < 20; i++) b = frameChange(b, 'remove')
    expect(b.frames).toHaveLength(1)
    expect(b.index).toBe(0)
    expect(animation(b)).not.toContain('@keyframes')
    expect(animation(starter)).toContain('prefers-reduced-motion')
    const invalid = { ...starter, frames: [Array(256).fill('<tag>')] }
    expect(validBook(invalid)).toBe(false)
    expect(() => animation(invalid)).toThrow()
  })
  it('detects overlapping shows on the same day, permits adjacent shows and produces UTC calendar records', () => {
    expect(shows).toHaveLength(18)
    const [a, b, c] = shows
    expect(clashes(a, b)).toBe(true)
    expect(clashes(a, { ...b, start: a.end })).toBe(false)
    expect(clashes(a, { ...b, day: 1 })).toBe(false)
    expect(isItinerary([a.id, b.id])).toBe(false)
    expect(isItinerary([a.id, a.id])).toBe(false)
    expect(isItinerary([a.id, c.id])).toBe(true)
    const result = calendar([a, c], true, new Date('2027-04-01T00:00:00Z'))
    expect(result.match(/BEGIN:VEVENT/g)).toHaveLength(2)
    expect(result).toContain('DTSTART:20270521T103000Z\r\nDTEND:20270521T111200Z')
    expect(result).toContain('DTSTAMP:20270401T000000Z')
    expect(result.endsWith('END:VCALENDAR\r\n')).toBe(true)
  })
  it('conserves energy across solar, storage and grid including idle loads and surplus generation', () => {
    for (const mode of [0, 1, 2]) {
      for (const solar of [0, 13, 60]) {
        for (const battery of [0, 30]) {
          const data = { ...setup(mode), solar, battery }
          expect(isEnergy(data)).toBe(true)
          const { rows, available, links, total, cost, share } = simulate(data)
          expect(available.reduce((a, b) => a + b, 0)).toBeCloseTo(total)
          expect(links.reduce((a, x) => a + x.value, 0)).toBeCloseTo(total)
          expect(rows.reduce((a, x) => a + x.cost, 0)).toBeCloseTo(cost)
          expect(available[2] * 0.26).toBeCloseTo(cost)
          expect(share).toBeGreaterThanOrEqual(0)
          for (const row of rows) expect(row.used.reduce((a, b) => a + b, 0)).toBeCloseTo(row.value)
        }
      }
    }
    const idle = simulate({ ...setup(0), hours: [0, 0, 0, 0, 0] })
    expect([idle.cost, idle.share, idle.links.length, idle.total]).toEqual([0, 0, 0, 0])
    expect(isEnergy({ ...setup(2), rate: -1 })).toBe(false)
    expect(csv(setup(0), true).trim().split('\r\n')).toHaveLength(6)
    expect(csv(setup(2), false)).toContain('储能')
  })
  it('plans baking across midnight, resumes from an absolute deadline and rejects corrupt state', () => {
    bakes.forEach((_, id) => {
      const plan = fresh(id)
      expect(isBake(plan)).toBe(true)
      expect(isBake({ ...plan, checked: [0, 0] })).toBe(false)
      expect(isBake({ ...plan, finish: '24:60' })).toBe(false)
      const steps = schedule(id, '00:25')
      expect(steps[0].previous).toBe(true)
      const deadline = { ...plan, deadline: 101000 }
      expect(remaining(deadline, 50100)).toBe(51)
      expect(remaining(deadline, 102000)).toBe(0)
      expect(atStep(deadline, 1).deadline).toBe(0)
      expect(atStep(deadline, 1).remaining).toBe(steps[1].minutes * 60)
    })
    expect(schedule(0, '00:30')[0].clock).toBe('21:57')
  })
})
