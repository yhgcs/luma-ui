import { describe, expect, it, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import userEvent from '@testing-library/user-event'
import {
  Sky,
  AnalogClock,
  MaterialPicker,
  ExplodedView,
  MorphPanel,
  Envelope,
  SignaturePad,
  CardFan,
  InkStamp,
  SunPath,
  WindRose,
  RangeBrush,
  PixelCanvas,
  SpritePlayer,
  DPad,
  Marquee,
  Combobox,
  DataTable,
  Sankey,
  DonutChart,
} from 'luma-kit-react'
import DaylightPanel from '../skills/luma-ui/references/DaylightPanel'

const key = (el: Element, key: string, opts = {}) => fireEvent.keyDown(el, { key, ...opts })
const slider = (name: string) => screen.getByRole('slider', { name })
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const value = (el: Element) => Number(el.getAttribute('aria-valuenow'))
const options = ['A', 'B', 'C'].map((value, i) => ({
  value,
  label: value,
  color: '#c98543',
  disabled: i === 1,
  content: value,
}))
function drag(el: Element, from: number[], to: number[], cancel = false) {
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 100))
  const data = (p: number[]) => ({
    pointerId: 3,
    button: 0,
    clientX: p[0],
    clientY: p[1],
    isPrimary: true,
  })
  fireEvent.pointerDown(el, data(from))
  fireEvent.pointerMove(el, data(to))
  if (cancel) fireEvent.pointerCancel(el, data(to))
  else fireEvent.pointerUp(el, data(to))
}
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('Watch controls', () => {
  it('normalizes fixed times across midnight and never depends on the server time zone', () => {
    const a = renderToString(<AnalogClock label="A" seconds={-1} numerals />)
    expect(a).toContain('23:59:59')
    expect(a).not.toContain('NaN')
    render(<AnalogClock label="B" seconds={90061} />)
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe('B · 01:01:01')
  })
  it('reads a live fixed UTC offset, then switches to a pinned time', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-10-02T15:59:59Z'))
    const { rerender } = render(<AnalogClock label="Studio" offsetMinutes={480} />)
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('23:59:59')
    act(() => vi.advanceTimersByTime(1010))
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('00:00:00')
    rerender(<AnalogClock label="Studio" seconds={0} />)
    expect(vi.getTimerCount()).toBe(0)
  })
  it('skips disabled swatches, keeps roving focus and reconciles a removed option', () => {
    const f = vi.fn()
    const { rerender } = render(<MaterialPicker label="Metal" items={options} onValueChange={f} />)
    const [a, , c] = screen.getAllByRole('radio')
    key(a, 'ArrowRight')
    expect(f).toHaveBeenCalledWith('C')
    expect(document.activeElement).toBe(c)
    expect(c.tabIndex).toBe(0)
    rerender(<MaterialPicker label="Metal" items={options.slice(0, 2)} onValueChange={f} />)
    expect(a.getAttribute('aria-checked')).toBe('true')
    expect(f).toHaveBeenCalledTimes(1)
  })
  it('supports keyboard depth and restores the original value on cancellation', () => {
    render(<ExplodedView label="Layers" layers={['glass', 'cover']} step={5} defaultValue={40} />)
    const el = slider('Layers')
    key(el, 'ArrowUp')
    expect(value(el)).toBe(45)
    drag(el, [41, 90], [41, 14], true)
    expect(value(el)).toBe(45)
    key(el, 'End')
    expect(value(el)).toBe(100)
  })
  it('closes a panel with Escape, restores focus and retains edits', async () => {
    const user = userEvent.setup()
    render(
      <MorphPanel summary="Edit">
        <input aria-label="Title" />
      </MorphPanel>,
    )
    await user.click(button('Edit'))
    await user.type(screen.getByRole('textbox'), 'saved{Escape}')
    expect(document.activeElement).toBe(button('Edit'))
    expect(screen.queryByRole('textbox')).toBeNull()
    await user.click(button('Edit'))
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('saved')
  })
})
describe('Correspondence', () => {
  it('keeps the envelope controlled and gives the note a voice when revealed', () => {
    const f = vi.fn()
    const { rerender } = render(
      <Envelope label="Open" open={false} onOpenChange={f}>
        Hello
      </Envelope>,
    )
    fireEvent.click(button('Open'))
    expect(f).toHaveBeenCalledWith(true)
    expect(button('Open').getAttribute('aria-expanded')).toBe('false')
    rerender(
      <Envelope label="Open" open>
        Hello
      </Envelope>,
    )
    expect(button(/Open.*Hello/).getAttribute('aria-expanded')).toBe('true')
  })
  it('makes a fan swipe and arrow navigation choose the same enabled cards', () => {
    const f = vi.fn()
    render(<CardFan label="Views" items={options} onValueChange={f} />)
    drag(screen.getByRole('radiogroup'), [86, 50], [11, 50])
    expect(f.mock.calls).toEqual([['C']])
    key(screen.getByRole('radio', { name: 'C' }), 'Home')
    expect(f.mock.calls).toEqual([['C'], ['A']])
  })
  it('stores a single vector per stroke and discards cancelled input', () => {
    const f = vi.fn()
    render(<SignaturePad label="Draw" onValueChange={f} />)
    const el = screen.getByRole('application')
    drag(el, [10, 50], [140, 80])
    expect(f).toHaveBeenLastCalledWith([
      [
        [30, 56],
        [300, 89.6],
      ],
    ])
    drag(el, [50, 23], [30, 80], true)
    expect(f).toHaveBeenCalledTimes(1)
    fireEvent.click(button('Undo'))
    expect(f).toHaveBeenLastCalledWith([])
  })
  it('can write, cancel and clear with only keys', () => {
    const f = vi.fn()
    render(<SignaturePad label="Sign" onValueChange={f} />)
    const el = screen.getByRole('application')
    key(el, ' ')
    key(el, 'ArrowRight')
    key(el, 'Escape')
    expect(f).not.toHaveBeenCalled()
    key(el, 'Enter')
    key(el, 'ArrowUp', { shiftKey: true })
    key(el, 'Enter')
    expect(f).toHaveBeenLastCalledWith([
      [
        [153, 56],
        [153, 44],
      ],
    ])
    fireEvent.click(button('Clear'))
    expect(f).toHaveBeenLastCalledWith([])
  })
  it('has a reversible ink stamp with a visible name', () => {
    const f = vi.fn()
    render(
      <InkStamp label="Mark" onPressedChange={f}>
        POSTA
      </InkStamp>,
    )
    const mark = button(/Mark.*POSTA/)
    fireEvent.click(mark)
    fireEvent.click(mark)
    expect(f.mock.calls).toEqual([[true], [false]])
  })
})
describe('Forecast', () => {
  it('draws deterministic, decorative sky art across midnight and accepts a useful alt label', () => {
    expect(renderToString(<Sky hour={25} paused />)).toBe(renderToString(<Sky hour={1} paused />))
    const { container } = render(
      <Sky paused hour={Infinity} weather="rain" scene="alpine" label="Mountains" />,
    )
    expect(screen.getByRole('img').getAttribute('data-still')).toBe('true')
    expect(container.innerHTML).not.toMatch(/NaN|undefined|Infinity/)
  })
  it('links the Skill example to a single precise time even after toggling rain', () => {
    render(<DaylightPanel />)
    const el = slider('Hour of day')
    key(el, 'ArrowRight')
    expect(screen.getByText('17:15')).toBeTruthy()
    fireEvent.click(screen.getByRole('switch'))
    expect(value(el)).toBe(17.25)
    key(el, 'End')
    expect(screen.getByText('24:00')).toBeTruthy()
  })
  it('handles polar boundary times and an invalid daylight range', () => {
    const { container } = render(<SunPath label="Hour" sunrise={0} sunset={24} defaultValue={24} />)
    key(slider('Hour'), 'Home')
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/)
    expect(renderToString(<SunPath label="Bad" sunset={-1} sunrise={25} />)).not.toMatch(/NaN|Infinity/)
  })
  it('reads a direction with custom units, handles an empty rose and clamps invalid values', () => {
    const { rerender } = render(
      <WindRose label="Wind" data={[-2, 10, 3, 0]} formatValue={(i, n) => i + ' / ' + n + ' kt'} />,
    )
    const el = slider('Wind')
    key(el, 'ArrowRight')
    expect(el.getAttribute('aria-valuetext')).toBe('1 / 10 kt')
    rerender(<WindRose label="Wind" data={[]} />)
    expect(slider('Wind').tabIndex).toBe(-1)
    expect(value(el)).toBe(0)
  })
  it('slides a selected window intact, clamps ends and preserves data on pointer cancellation', () => {
    const f = vi.fn()
    render(
      <RangeBrush
        labels={['From', 'To']}
        data={[1, 2, 1, 8, 9, 4, 2, 1, 4, 8, 3]}
        defaultValue={[7, 2]}
        onValueChange={f}
      />,
    )
    const a = slider('From'),
      b = slider('To')
    expect([value(a), value(b)]).toEqual([2, 7])
    drag(a.parentElement!, [40, 45], [95, 45])
    expect([value(a), value(b)]).toEqual([5, 10])
    drag(a.parentElement!, [50, 45], [0, 45], true)
    expect([value(a), value(b)]).toEqual([5, 10])
    key(b, 'Home')
    expect(value(b)).toBe(5)
    key(a, 'End')
    expect(value(a)).toBe(5)
  })
})
describe('Pixels', () => {
  it('interpolates gaps and commits once, without modifying caller data', () => {
    const f = vi.fn(),
      pixels = Array(16).fill('')
    render(<PixelCanvas columns={4} label="Paint" color="#123" value={pixels} onValueChange={f} />)
    const el = screen.getByRole('application')
    drag(el, [0, 0], [100, 100])
    expect(f.mock.calls[0][0]).toEqual(pixels.map((_, i) => (i % 5 === 0 ? '#123' : '')))
    expect(pixels.every((p) => p === '')).toBe(true)
    drag(el, [50, 50], [10, 10], true)
    expect(f).toHaveBeenCalledTimes(1)
  })
  it('uses a keyboard cursor and supports erasing and read-only frames', () => {
    const f = vi.fn()
    const { rerender } = render(
      <PixelCanvas label="Paint" columns={2} rows={1} color="red" onValueChange={f} />,
    )
    const el = screen.getByRole('application')
    key(el, 'ArrowRight')
    key(el, ' ')
    key(el, 'Delete')
    expect(f.mock.calls).toEqual([[['', 'red']], [['', '']]])
    rerender(<PixelCanvas label="Paint" disabled color="green" onValueChange={f} />)
    key(el, 'Enter')
    expect(f).toHaveBeenCalledTimes(2)
  })
  it('resets the playback head when frames shrink or playback restarts', () => {
    const { rerender } = render(
      <SpritePlayer label="Flip" frames={[['red'], ['blue']]} columns={1} startFrame={1} paused />,
    )
    const el = screen.getByRole('img')
    expect(el.getAttribute('data-frame')).toBe('1')
    rerender(<SpritePlayer label="Flip" frames={[]} paused />)
    expect(el.getAttribute('data-frame')).toBe('0')
    expect(el.querySelectorAll('path')).toHaveLength(0)
  })
  it('stops repeating a held direction when the window loses focus', () => {
    vi.useFakeTimers()
    const press = vi.fn()
    render(<DPad label="Move" onPress={press} />)
    const pad = screen.getByRole('group')
    key(pad, 'ArrowLeft')
    act(() => vi.advanceTimersByTime(545))
    expect(press).toHaveBeenCalledTimes(3)
    fireEvent.blur(window)
    act(() => vi.advanceTimersByTime(2000))
    expect(press.mock.calls).toEqual([['left'], ['left'], ['left']])
  })
  it('offers an accessible pause button with just one copy of its text', () => {
    const f = vi.fn()
    render(
      <Marquee label="Pause" defaultPaused onPausedChange={f}>
        Move me
      </Marquee>,
    )
    fireEvent.click(button(/^Pause Move me$/))
    expect(f).toHaveBeenCalledWith(false)
  })
})
describe('Data surfaces', () => {
  it('discards nonpositive flows and exposes accessible source-to-target controls', () => {
    const f = vi.fn()
    render(
      <Sankey
        label="Flow"
        links={[3, 0, -1, Infinity].map((value, i) => ({
          source: 'A',
          target: 'B',
          id: String(i),
          value,
        }))}
        onValueChange={f}
      />,
    )
    expect(screen.getAllByRole('button')).toHaveLength(1)
    key(button('A → B · 3'), 'Enter')
    expect(f).toHaveBeenCalledWith('0')
  })
  it('renders the zero case and updates the donut reading on keyboard selection', () => {
    const { rerender } = render(<DonutChart label="Share" data={[]} />)
    expect(screen.getByText('0')).toBeTruthy()
    rerender(
      <DonutChart
        label="Share"
        data={[
          { label: 'Sun', value: 30, id: 's' },
          { label: 'Wind', value: 14, id: 'w' },
        ]}
      />,
    )
    expect(screen.getByText('44')).toBeTruthy()
    key(button('Wind · 14'), ' ')
    expect(screen.getByText('14')).toBeTruthy()
  })
  it('sorts numbers stably, uses original values instead of custom cells and leaves props intact', () => {
    const rows = [
      { id: 'x', w: 10 },
      { id: 'a', w: 3 },
      { id: 'b', w: 3 },
    ]
    render(
      <DataTable
        rows={rows}
        label="Table"
        rowKey={(r) => r.id}
        columns={[
          { key: 'n', label: 'Name', sortable: false, value: (r) => r.id },
          { key: 'w', label: 'Watts', value: (r) => r.w, render: (r) => r.w + ' W' },
        ]}
      />,
    )
    const order = () =>
      screen
        .getAllByRole('row')
        .slice(1)
        .map((el) => el.getAttribute('data-key'))
    fireEvent.click(button(/Watts/))
    expect(order()).toEqual(['a', 'b', 'x'])
    fireEvent.click(button(/Watts/))
    expect(order()).toEqual(['x', 'a', 'b'])
    expect(rows.map((r) => r.id)).toEqual(['x', 'a', 'b'])
    expect(screen.getAllByRole('button')).toHaveLength(1)
  })
  it('filters aliases, skips disabled options, ignores IME confirmation and reverts an uncommitted query', async () => {
    const f = vi.fn(),
      user = userEvent.setup()
    render(
      <Combobox
        label="City"
        items={[...options, { value: 'tokyo', label: '東京', keywords: ['Tokyo'] }]}
        onValueChange={f}
      />,
    )
    const el = screen.getByRole('combobox') as HTMLInputElement
    await user.click(el)
    key(el, 'ArrowDown')
    key(el, 'Enter')
    expect(el.value).toBe('C')
    await user.click(el)
    fireEvent.compositionStart(el)
    fireEvent.change(el, { target: { value: 'tok' } })
    key(el, 'Enter')
    expect(f.mock.calls).toEqual([['C']])
    fireEvent.compositionEnd(el)
    key(el, 'Enter')
    expect(f.mock.calls).toEqual([['C'], ['tokyo']])
    await user.click(el)
    await user.type(el, 'missing')
    key(el, 'Escape')
    expect(el.value).toBe('東京')
  })
})
