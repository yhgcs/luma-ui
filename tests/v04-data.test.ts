import { describe, expect, it } from 'vitest'
import { home, profile, route, viewport, zoomAt } from '../packages/ui/src/routes'
import { projector } from '../packages/ui/src/sphere'
import { recordsOK, worlds } from '../apps/site/src/showcase/observation'
import { original, parts, validRecipes } from '../apps/site/src/showcase/mix'
import { notesOK, plates } from '../apps/site/src/showcase/plates'
import { runPipeline, validSteps } from '../apps/site/src/showcase/pipeline'
import { clock, elevation, samples, trails, validTrips } from '../apps/site/src/showcase/trails'

describe('Motion geometry', () => {
  it('projects a rotating sphere, wraps the texture seam and respects the ring shadow', () => {
    const frame = (angle: number, rings: boolean) => {
      const pixels = new Uint8ClampedArray(32 * 32 * 4)
      projector(32, 'gas', rings)(pixels, angle)
      return pixels
    }
    const start = frame(0, true)
    expect(start[3]).toBe(0)
    expect(start[(16 * 32 + 16) * 4 + 3]).toBe(255)
    expect(start).toEqual(frame(360, true))
    expect(start).not.toEqual(frame(90, true))
    expect(start).not.toEqual(frame(0, false))
  })
  it('keeps the anchor stationary through zoom, clips translation and returns home', () => {
    const anchor = { x: 25, y: -34 }
    const two = zoomAt(home, 2, anchor, 4)
    expect(two).toEqual({ x: -25, y: 34, scale: 2 })
    const four = zoomAt(two, 6, anchor, 4)
    expect(four.x + anchor.x * four.scale).toBe(anchor.x)
    expect(four.y + anchor.y * four.scale).toBe(anchor.y)
    expect(zoomAt(four, 1, anchor, 4)).toEqual(home)
    expect(viewport({ x: 51, y: -51, scale: 2 }, 4)).toEqual({ x: 50, y: -50, scale: 2 })
  })
  it('projects near points by distance along the actual rendered path, ignoring repeated vertices', () => {
    const line = route(
      [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 100, y: 0 },
        { x: 100, y: 100 },
      ],
      300,
      100,
    )
    expect(line.length).toBe(400)
    expect(line.at(50)).toEqual({ x: 200, y: 0 })
    expect(line.nearest(304, 60)).toBeCloseTo(90)
    expect(line.at(200)).toEqual({ x: 300, y: 100 })
    expect(route([], 120, 60).nearest(-1, 0)).toBe(0)
    expect(route([{ x: 25, y: 25 }], 120, 60).at(60)).toEqual({ x: 30, y: 15 })
  })
  it('interpolates a profile without NaN for flat and empty data', () => {
    expect(profile([]).read(85)).toEqual({ height: 0, y: 50 })
    expect(profile([24]).read(15)).toEqual({ height: 24, y: 50 })
    expect(profile([800, 1200, 600]).read(75).height).toBe(900)
    expect(profile([NaN, 8]).read(50)).toEqual({ height: 4, y: 50 })
  })
})

describe('Showcase documents and local interactions', () => {
  it('rejects stale planet indices, duplicate observations and angles beyond one revolution', () => {
    const note = { id: '1', world: 0, angle: 359, text: 'Evening' }
    expect(recordsOK([note])).toBe(true)
    for (const value of [
      [note, note],
      [{ ...note, world: worlds.length }],
      [{ ...note, angle: 360 }],
      [{ ...note, text: '  ' }],
      [null],
    ])
      expect(recordsOK(value)).toBe(false)
  })
  it('keeps the total in millilitres and excludes unknown or duplicate add-ins', () => {
    const doc = { ...original, id: 'one', name: 'Fizzy' }
    expect(validRecipes([doc])).toBe(true)
    expect(validRecipes([{ ...doc, extras: ['0', '0'] }])).toBe(false)
    expect(validRecipes([{ ...doc, extras: ['4'] }])).toBe(false)
    expect(validRecipes([{ ...doc, volume: 0 }])).toBe(false)
    const { juice, water } = parts({ ...original, volume: 411, strength: 15 })
    expect(juice).toBe(62)
    expect(juice + water).toBe(411)
  })
  it('allows notes without bookmarks, with one document per plate', () => {
    const note = { id: plates[0].id, text: 'Pattern', marked: false }
    expect(notesOK([note])).toBe(true)
    expect(notesOK([note, note])).toBe(false)
    expect(notesOK([{ ...note, text: 'x'.repeat(451) }])).toBe(false)
    expect(notesOK([{ ...note, id: 'missing' }])).toBe(false)
  })
  it('executes a real pipeline in order without mutating earlier results', () => {
    const docs = runPipeline(' item10 \r\nItem2\nitem2\r\n\n', [
      'trim',
      'lower',
      'unique',
      'sort',
      'number',
    ])
    expect(docs.map((doc) => doc.kind)).toEqual([
      'input',
      'trim',
      'lower',
      'unique',
      'sort',
      'number',
      'output',
    ])
    expect(docs[0].rows).toEqual([' item10 ', 'Item2', 'item2', '', ''])
    expect(docs[3].rows).toEqual(['item10', 'item2'])
    expect(docs.at(-1)?.rows).toEqual(['01. item2', '02. item10'])
    expect(runPipeline('', []).at(-1)?.rows).toEqual([])
    expect(validSteps(['trim', 'upper', 'reverse'])).toBe(true)
    expect(validSteps(['trim', 'trim'])).toBe(false)
    expect(validSteps(['missing'])).toBe(false)
  })
  it('uses the map aspect ratio to sample the terrain at equal distances for each trail', () => {
    for (const { points } of trails) {
      const line = route(points, 100, 69)
      const { values, ascent } = samples(points)
      expect(ascent).toBeGreaterThan(0)
      expect(values.length).toBe(121)
      values.forEach((sample, i) => {
        const p = line.at((i / 120) * 100)
        expect(sample).toBe(elevation(p.x, p.y / 0.69))
      })
    }
  })
  it('rolls time past midnight and validates pace, start increments and distinct plans', () => {
    expect(clock('23:45', 15)).toBe('00:00 +1')
    expect(clock('23:45', 14.2)).toBe('23:59')
    const plan = { route: 1, time: '07:05', pace: 100 }
    expect(validTrips([plan])).toBe(true)
    for (const value of [
      [plan, plan],
      [{ ...plan, pace: 151 }],
      [{ ...plan, time: '24:00' }],
      [{ ...plan, time: '10:21' }],
      [null],
    ])
      expect(validTrips(value)).toBe(false)
  })
})
