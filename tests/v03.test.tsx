import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  PowerButton,
  ColorWheel,
  LevelFader,
  XYPad,
  CoverFlow,
  WheelPicker,
  SeatMap,
  RouteMap,
  SlideConfirm,
  SplitFlap,
  BezierEditor,
  Scrubber,
  GradientEditor,
  TransformBox,
  KineticType,
  WeekStrip,
  BarChart,
  SwipeActions,
  ReorderList,
  CommandPalette,
} from 'luma-kit-react'

const press = (target: HTMLElement, key: string) => fireEvent.keyDown(target, { key })
const slider = (name: string) => screen.getByRole('slider', { name })
const button = (name: string) => screen.getByRole('button', { name })
const now = (name: string) => Number(slider(name).getAttribute('aria-valuenow'))
const items = Array.from('ABCDEFG', (id) => ({ id, label: id, content: id }))

describe('Lighting controls', () => {
  it('preserves controlled and disabled power states for native activation', async () => {
    const change = vi.fn(),
      user = userEvent.setup()
    render(
      <>
        <PowerButton label="Power" pressed={false} onPressedChange={change} />
        <PowerButton label="Locked" disabled defaultPressed onPressedChange={change} />
      </>,
    )
    await user.tab()
    await user.keyboard(' ')
    expect(button('Power').getAttribute('aria-pressed')).toBe('false')
    await user.click(button('Locked'))
    expect(change.mock.calls).toEqual([[true]])
  })
  it('rounds the rendered plane and changes one axis at a time', () => {
    const change = vi.fn()
    render(<XYPad label="Pan" defaultValue={[-1, 98.7]} onValueChange={change} />)
    press(slider('Y'), 'End')
    press(slider('X'), 'ArrowRight')
    expect(change.mock.calls).toEqual([[[0, 100]], [[1, 100]]])
    expect(now('X')).toBe(1)
  })
  it('enforces the distinct bounds on color and keeps controlled values', () => {
    const change = vi.fn()
    render(<ColorWheel label="Hue ring" value={[120, 31]} onValueChange={change} />)
    press(slider('Hue'), 'End')
    press(slider('Saturation'), 'Home')
    expect(change.mock.calls).toEqual([[[359, 31]], [[120, 0]]])
    expect(now('Hue')).toBe(120)
  })
  it('supports fractional steps, formatted values and disabled faders', () => {
    const { rerender } = render(
      <LevelFader label="Level" min={-1} max={1} step={0.1} formatValue={(x) => x + ' dB'} />,
    )
    press(slider('Level'), 'ArrowUp')
    expect(slider('Level').getAttribute('aria-valuetext')).toBe('-0.9 dB')
    rerender(<LevelFader label="Level" min={-1} max={1} step={0.1} disabled />)
    press(slider('Level'), 'End')
    expect(now('Level')).toBe(-0.9)
  })
  it('moves cover focus to a previously hidden item and copes with a shorter list', () => {
    const { rerender } = render(<CoverFlow label="Album" items={items} />)
    press(button('A'), 'End')
    expect(document.activeElement).toBe(button('G'))
    rerender(<CoverFlow label="Album" items={items.slice(0, 2)} />)
    expect(button('B').tabIndex).toBe(0)
  })
})

describe('Journey', () => {
  it('selects picker rows and exposes the active option even when jumping', () => {
    render(<WheelPicker label="Row" items={items.map((it) => it.label)} />)
    const list = screen.getByRole('listbox')
    press(list, 'PageDown')
    const chosen = screen.getByRole('option', { selected: true })
    expect([chosen.textContent, chosen.id]).toEqual(['E', list.getAttribute('aria-activedescendant')])
  })
  it('navigates around aisles and unavailable seats, applying a selection cap', () => {
    const change = vi.fn()
    render(
      <SeatMap
        label="Cabin"
        rows={[
          [null, 'A', 'B', null, 'C'],
          ['D', 'E', 'F', null, 'G'],
        ]}
        limit={2}
        unavailable={['B']}
        defaultValue={['B', 'B', 'D']}
        onValueChange={change}
      />,
    )
    press(button('A'), 'ArrowRight')
    expect(document.activeElement).toBe(button('C'))
    fireEvent.click(button('C'))
    fireEvent.click(button('E'))
    fireEvent.click(button('D'))
    fireEvent.click(button('E'))
    expect(change.mock.calls).toEqual([[['D', 'C']], [['C']], [['C', 'E']]])
  })
  it('lets the passenger replace a single seat', () => {
    render(<SeatMap label="Cabin" rows={[['A', 'B']]} defaultValue={['A']} />)
    fireEvent.click(button('B'))
    expect(screen.getAllByRole('button', { pressed: true })).toEqual([button('B')])
  })
  it('selects stations by keyboard and renders one stop without invalid coordinates', () => {
    const { rerender, container } = render(<RouteMap label="Trip" stops={['A', 'B', 'C']} />)
    press(button('A'), 'End')
    expect(button('C').getAttribute('aria-pressed')).toBe('true')
    rerender(<RouteMap label="Trip" stops={['A']} />)
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/)
  })
  it('supports tap twice, Escape, blur, keyboard activation and a single confirmation', async () => {
    const change = vi.fn(),
      user = userEvent.setup()
    render(<SlideConfirm label="Book" onConfirmedChange={change} />)
    await user.click(button('Book'))
    await user.keyboard('{Escape}')
    await user.click(button('Book'))
    fireEvent.blur(button('Tap to confirm'))
    expect(change).not.toHaveBeenCalled()
    await user.click(button('Book'))
    await user.click(button('Tap to confirm'))
    await user.click(button('Done'))
    expect(change.mock.calls).toEqual([[true]])
  })
  it('gives the current display one accessible name when glyphs change', () => {
    const { rerender } = render(<SplitFlap text="22:40" />)
    rerender(<SplitFlap text="07:19" label="7.19 am" />)
    expect(screen.getAllByRole('img')).toEqual([screen.getByRole('img', { name: '7.19 am' })])
  })
})

describe('Creative instruments', () => {
  it('limits timing handles while allowing motion to overshoot', () => {
    const change = vi.fn()
    render(<BezierEditor label="Ease" defaultValue={[0, 0, 1, 1]} onValueChange={change} />)
    press(slider('Y1'), 'Home')
    press(slider('X2'), 'ArrowLeft')
    expect(change).toHaveBeenLastCalledWith([0, -0.5, 0.99, 1])
  })
  it('snaps scrub values and handles a collapsed range', () => {
    const { container, rerender } = render(
      <Scrubber label="Frame" min={2} max={20} step={3} defaultValue={7} />,
    )
    expect(now('Frame')).toBe(8)
    rerender(<Scrubber label="Frame" min={2} max={2} />)
    expect(now('Frame')).toBe(2)
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/)
  })
  it('keeps gradient stops sorted, protects the last pair and respects the cap', () => {
    const update = vi.fn()
    render(<GradientEditor label="Ink" maxStops={3} onValueChange={update} />)
    expect((button('Add stop') as HTMLButtonElement).disabled).toBe(true)
    press(slider('Stop 1'), 'End')
    expect(now('Stop 1')).toBe(now('Stop 2'))
    fireEvent.click(button('Remove stop'))
    expect((button('Remove stop') as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(button('Add stop'))
    const stops = update.mock.calls.at(-1)?.[0] as { offset: number }[]
    expect(stops).toHaveLength(3)
    expect(stops.map((s) => s.offset)).toEqual(stops.map((s) => s.offset).sort((a, b) => a - b))
  })
  it('commits a transformed object for each keyboard edit', () => {
    const commit = vi.fn()
    render(
      <TransformBox label="Art" onCommit={commit}>
        Hello
      </TransformBox>,
    )
    press(slider('Rotate'), 'Home')
    press(slider('Scale'), 'End')
    press(slider('X'), 'PageDown')
    expect(commit.mock.calls.at(-1)?.[0]).toEqual({ x: 40, y: 50, scale: 2.2, rotate: -180 })
  })
  it('keeps combined graphemes intact and accepts a manually driven phase', () => {
    const text = '日👩🏽‍💻e\u0301'
    const { rerender } = render(<KineticType text={text} progress={0} />)
    const glyphs = screen.getByRole('img', { name: text }).children
    expect(glyphs).toHaveLength(3)
    const start = glyphs[0].getAttribute('style')
    rerender(<KineticType text={text} progress={0.25} />)
    expect(glyphs[0].getAttribute('style')).not.toBe(start)
  })
})

describe('Planning', () => {
  it('navigates by calendar day through a leap day and across years', () => {
    const change = vi.fn()
    const { rerender } = render(
      <WeekStrip
        label="Date"
        defaultValue={new Date(2024, 1, 28, 23)}
        locale="en-US"
        onValueChange={change}
      />,
    )
    press(screen.getByRole('button', { pressed: true }), 'ArrowRight')
    expect(change).toHaveBeenCalledWith(new Date(2024, 1, 29, 12))
    rerender(
      <WeekStrip label="Date" value={new Date(2024, 11, 31)} locale="en-US" onValueChange={change} />,
    )
    fireEvent.click(button('Next week'))
    expect(change).toHaveBeenLastCalledWith(new Date(2025, 0, 7, 12))
  })
  it('draws signed bars from a shared baseline and formats nonfinite values as zero', () => {
    const { container } = render(
      <BarChart
        label="Delta"
        data={[
          { label: 'A', value: -3 },
          { label: 'B', value: NaN },
          { label: 'C', value: 1 },
        ]}
        formatValue={(v) => v + 'h'}
      />,
    )
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/)
    expect(button('A, -3h').querySelector('i')?.style.height).toBe('75%')
    press(button('B, 0h'), 'End')
    expect(document.activeElement).toBe(button('C, 1h'))
  })
  it('reveals the tray with a keyboard alternative and restores focus after action', async () => {
    const action = vi.fn(),
      user = userEvent.setup()
    render(
      <SwipeActions label="More" actions={[{ id: 'save', label: 'Save' }]} onAction={action}>
        Message
      </SwipeActions>,
    )
    const toggle = button('More')
    expect(screen.queryByRole('button', { name: 'Save' })).toBeNull()
    await user.click(toggle)
    await user.click(button('Save'))
    expect(action).toHaveBeenCalledWith('save')
    expect(document.activeElement).toBe(toggle)
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
  })
  it('offers non-drag movement, does not mutate the list, and announces status', async () => {
    const sort = vi.fn(),
      user = userEvent.setup()
    render(<ReorderList items={items.slice(0, 3)} label="Agenda" onOrderChange={sort} />)
    await user.click(button('Move B'))
    await user.click(button('Move up B'))
    expect(sort).toHaveBeenCalledWith(['B', 'A', 'C'])
    press(button('Move A'), 'End')
    expect(sort).toHaveBeenLastCalledWith(['B', 'C', 'A'])
    expect(screen.getByRole('status').textContent).toContain('A')
    expect(within(screen.getByRole('list')).getAllByRole('listitem')[0].textContent).toContain('A')
  })
  it('filters with multiple terms, skips disabled commands and ignores composing Enter', async () => {
    const choose = vi.fn(),
      open = vi.fn(),
      user = userEvent.setup()
    render(
      <CommandPalette
        open
        title="Commands"
        onOpenChange={open}
        onSelect={choose}
        commands={[
          { id: 'a', label: 'Add note', disabled: true },
          { id: 'b', label: 'New note', keywords: ['add'] },
          { id: 'c', label: 'Add event' },
        ]}
      />,
    )
    const input = screen.getByRole('combobox')
    await user.type(input, 'NO add')
    expect(screen.getAllByRole('option')).toHaveLength(2)
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
    expect(choose).not.toHaveBeenCalled()
    await user.keyboard('{Enter}')
    expect(choose.mock.calls).toEqual([['b']])
    expect(open).toHaveBeenCalledWith(false)
  })
})
