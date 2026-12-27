import { describe, expect, it } from 'vitest'
import { setUnits, totals, validBag, type Line } from '../apps/site/src/showcase/cart'
import {
  edit,
  eq,
  neutral,
  develop,
  histogram,
  initialGrade,
  looks,
} from '../apps/site/src/showcase/develop'
import {
  calendar,
  dayKey,
  goals,
  completion,
  sampleLog,
  saveEntry,
  summarize,
  validLog,
  type Workout,
} from '../apps/site/src/showcase/activity'
import { makeClock, pause, start, tick, isSessions } from '../apps/site/src/showcase/timer'
import { records } from '../apps/site/src/showcase/recordings'

describe('Aural shopping bag', () => {
  const pearl: Line = { edition: 'solo', finish: 'pearl', units: 1 }
  it('merges only matching colour and package combinations and never mutates the original', () => {
    const input = [pearl]
    const mixed = setUnits(
      setUnits(input, { ...pearl, finish: 'slate' }, 2),
      { ...pearl, edition: 'travel' },
      3,
    )
    expect(totals(mixed)).toEqual({ count: 6, cost: 1699 * 3 + 1899 * 3 })
    const more = setUnits(mixed, pearl, 40)
    expect(more[0].units).toBe(9)
    expect(input[0].units).toBe(1)
    expect(setUnits(more, pearl, 0)).toEqual(mixed.slice(1))
    expect(validBag(more)).toBe(true)
  })
  it('rejects malformed or duplicate persisted lines', () => {
    expect(validBag([pearl, pearl])).toBe(false)
    expect(validBag([{ ...pearl, finish: 'missing' }])).toBe(false)
    expect(validBag([null])).toBe(false)
    expect(validBag([{ ...pearl, units: 1.1 }])).toBe(false)
  })
})

describe('Lenso image processing', () => {
  it('keeps unedited pixels and alpha intact and renders grayscale', () => {
    const rgba = new Uint8ClampedArray([125, 81, 216, 255, 13, 171, 23, 56])
    const dest = new Uint8ClampedArray(8)
    develop(rgba, dest, 2, neutral)
    expect(dest).toEqual(rgba)
    develop(rgba, dest, 2, looks[3].grade)
    expect(dest[0]).toBe(dest[1])
    expect(dest[1]).toBe(dest[2])
    expect(dest[7]).toBe(56)
    expect(rgba[1]).toBe(81)
    expect(histogram(dest)).toHaveLength(3)
    expect(histogram(dest).join('')).not.toContain('NaN')
  })
  it('groups continuous edits, branches on a new change and can undo back to neutral', () => {
    const one = edit(initialGrade, { patch: { exposure: 6 }, batch: 7 })
    const two = edit(one, { patch: { exposure: 13 }, batch: 7 })
    expect(two.at).toBe(2)
    const back = edit(two, 'undo')
    expect(back.list[back.at]).toEqual(looks[1].grade)
    expect(edit(back, 'redo').list[2].exposure).toBe(13)
    const branch = edit(back, { patch: { warmth: 9 } })
    expect(edit(branch, 'redo').at).toBe(branch.at)
    expect(branch.list[2].exposure).toBe(looks[1].grade.exposure)
    expect(eq(branch.list[0], neutral)).toBe(true)
    expect(edit(initialGrade, { patch: looks[1].grade })).toBe(initialGrade)
  })
  it('bounds memory and coalesces a drag that ends back at its start', () => {
    let state = edit(initialGrade, { patch: { contrast: 3 }, batch: 3 })
    state = edit(state, { patch: { contrast: initialGrade.list[1].contrast }, batch: 3 })
    expect(state.list).toEqual(initialGrade.list)
    for (let i = 0; i < 90; i++) state = edit(state, { patch: { contrast: i } })
    expect(state.list).toHaveLength(51)
    expect(state.at).toBe(50)
  })
})

describe('Pulse calendar and records', () => {
  const end = new Date(2024, 2, 1, 23)
  const log = sampleLog(end)
  const dates = calendar(end)
  const entry: Workout = {
    day: '2024-02-29',
    id: 'new',
    minutes: 27,
    steps: 3680,
    energy: 236,
    kind: '步行',
    sample: false,
    note: '',
  }
  it('uses local dates, stable demo data and a 12 week range across leap days', () => {
    expect(dates).toHaveLength(84)
    expect(dayKey(dates[82])).toBe(entry.day)
    expect(dates.every((day) => day.getHours() === 12)).toBe(true)
    expect(log).toEqual(sampleLog(end))
    expect(validLog(log)).toBe(true)
    const today = summarize(log.entries, dates, true)[83]
    expect(today).toMatchObject({ energy: 482, minutes: 49, steps: 8422 })
    expect(completion(today, goals)).toBe(82)
    expect(completion({ ...goals, minutes: 1234 }, goals)).toBe(100)
  })
  it('can hide generated records and edit a personal record without duplication', () => {
    const entries = saveEntry(log.entries, entry)
    const changed = saveEntry(entries, { ...entry, minutes: 5 })
    expect(changed.length).toBe(entries.length)
    const data = summarize(changed, dates, false)
    expect(data[82]).toMatchObject({ minutes: 5, steps: 3680 })
    expect(data[83].records).toHaveLength(0)
    expect(validLog({ ...log, entries: [{ ...entry, energy: -2 }] })).toBe(false)
    expect(validLog({ ...log, goals: { ...goals, steps: 0 } })).toBe(false)
  })
})
describe('Still clock', () => {
  it('uses deadlines, retains sub-second time on pause and handles delayed timers', () => {
    const clock = start(makeClock(10), 555)
    const cut = pause(tick(clock, 1213), 1643)
    expect(cut.remaining).toBe(8912)
    expect(tick(cut, 90555)).toBe(cut)
    const resumed = start(cut, 1000000)
    expect(tick(resumed, 999900).remaining).toBe(8912)
    const completed = tick(resumed, 1100000)
    expect(completed).toEqual({ duration: 10, remaining: 0, deadline: null })
    expect(start(completed, 1200000).remaining).toBe(10000)
    expect(isSessions([{ duration: 10, at: 1300000 }])).toBe(true)
    expect(isSessions([null])).toBe(false)
  })
  it('supplies a normalized amplitude envelope for each audio file', () => {
    expect(records).toHaveLength(3)
    for (const record of records) {
      expect(record.wave).toHaveLength(82)
      expect(Math.max(...record.wave)).toBe(1)
      expect(Math.min(...record.wave)).toBeGreaterThanOrEqual(0)
    }
  })
})
