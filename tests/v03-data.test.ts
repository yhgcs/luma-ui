import { describe, expect, it } from 'vitest'
import {
  dateKey,
  dateOf,
  offset,
  week,
  reorder,
  validTasks,
  sampleTasks,
  titleOf,
} from '../apps/site/src/showcase/planner'
import { clock, nextDates, total, occupied, validTickets } from '../apps/site/src/showcase/rail'
import { designs, ease, ribbon } from '../apps/site/src/showcase/poster'

describe('Alto journeys', () => {
  const ticket = { id: 'AL-126', day: '2026-12-31', departure: 0, destination: 2, seats: ['1A', '3B'] }
  it('computes upcoming days across calendar boundaries', () => {
    const dates = nextDates(new Date(2026, 11, 30, 23))
    expect(dates.map((d) => d.key).slice(0, 2)).toEqual(['2026-12-31', '2027-01-01'])
    expect(nextDates(new Date(2024, 1, 28), 1)[0].key).toBe('2024-02-29')
    expect(clock(6 * 60 + 8)).toBe('06:08')
    expect(total(ticket)).toBe(114)
  })
  it('isolates held seats by local date and service', () => {
    const existing = occupied([], ticket.day, 0)
    expect(occupied([ticket], ticket.day, 0)).toEqual([...existing, ...ticket.seats])
    expect(occupied([ticket], ticket.day, 1)).toEqual(occupied([], ticket.day, 1))
    expect(occupied([ticket], '2027-01-01', 0)).toEqual(occupied([], '2027-01-01', 0))
  })
  it('rejects malformed ticket records and duplicate selections', () => {
    expect(validTickets([ticket])).toBe(true)
    for (const data of [
      null,
      [null],
      [ticket, ticket],
      [{ ...ticket, seats: ['1A', '1A'] }],
      [{ ...ticket, seats: ['9Z'] }],
      [{ ...ticket, destination: -1 }],
      [{ ...ticket, day: '2026-02-31' }],
      [{ ...ticket, departure: 0.5 }],
    ])
      expect(validTickets(data)).toBe(false)
  })
})
describe('Forma motion', () => {
  it('inverts the x coordinate of a timing curve and preserves overshoot', () => {
    expect(ease([0, 0, 1, 1], 0.3)).toBeCloseTo(0.3, 4)
    expect(ease([0.45, -0.5, 0.65, 1.5], 0.89)).toBeGreaterThan(1)
    expect(ease([1, 0, 1, 1], 0.5)).toBeLessThan(0.15)
  })
  it('closes the loop for every ribbon without invalid transforms', () => {
    for (const d of designs) {
      for (let i = 0; i < 58; i++) {
        const value = ribbon(d.layout, i / 57, ease(d.curve, 0))
        expect(value).not.toMatch(/NaN|Infinity/)
        expect(value).toEqual(ribbon(d.layout, i / 57, ease(d.curve, 1)))
      }
    }
  })
})
describe('Orbit planner', () => {
  const today = new Date(2027, 0, 1)
  const tasks = sampleTasks(today)
  const key = dateKey(today)
  it('uses Monday-first calendar days without UTC date shifts', () => {
    expect(week(today).map(dateKey)).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ])
    expect(dateKey(offset(dateOf(key), -1))).toBe('2026-12-31')
    expect(validTasks(tasks)).toBe(true)
  })
  it('replaces only the selected day and rejects incomplete permutations', () => {
    const order = tasks
      .filter((t) => t.day === key)
      .map((t) => t.id)
      .reverse()
    const result = reorder(tasks, key, order)
    expect(result.filter((t) => t.day === key).map((t) => t.id)).toEqual(order)
    expect(result.filter((t) => t.day !== key)).toEqual(tasks.filter((t) => t.day !== key))
    expect(reorder(tasks, key, [...order, order[0]])).toBe(tasks)
    expect(reorder(tasks, key, order.slice(1))).toBe(tasks)
    expect(
      reorder(
        tasks,
        key,
        order.map(() => order[0]),
      ),
    ).toBe(tasks)
  })
  it('localizes samples while treating custom titles as plain user text', () => {
    const item = tasks.find((t) => t.day === key)!
    const copy = { ...item, sample: undefined, title: 'Prototype & 设计' }
    expect(titleOf(item, true)).not.toBe(titleOf(item, false))
    expect(titleOf(copy, false)).toEqual(titleOf(copy, true))
    expect(validTasks([copy])).toBe(true)
    for (const data of [
      null,
      [null],
      [copy, copy],
      [{ ...item, sample: -3 }],
      [{ ...copy, day: '2025-02-29' }],
      [{ ...copy, time: '28:99' }],
      [{ ...copy, title: ' ' }],
    ]) {
      expect(validTasks(data)).toBe(false)
    }
  })
})
