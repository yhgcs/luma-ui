import { it, expect, vi, describe } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  Planet,
  Starfield,
  Compass,
  RadialMenu,
  LiquidGauge,
  PeelSticker,
  ChoiceChips,
  ConfettiButton,
  PageTurn,
  Filmstrip,
  Magnifier,
  Hotspots,
  FlowCanvas,
  TreeView,
  SplitPane,
  LogStream,
  PanZoom,
  PathProgress,
  ElevationChart,
  TimePicker,
} from 'luma-kit-react'
import PlanetPanel from '../skills/luma-ui/references/PlanetPanel'
const slider = (name: string) => screen.getByRole('slider', { name })
const key = (el: HTMLElement, key: string, shiftKey = false) => fireEvent.keyDown(el, { key, shiftKey })
const value = (el: HTMLElement) => Number(el.getAttribute('aria-valuenow'))
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const selected = (el: HTMLElement) => el.getAttribute('aria-pressed') === 'true'
const items = ['A', 'B', 'C'].map((id) => ({ id, label: id, content: id }))

describe('Celestial controls', () => {
  it('shares a single wrapped angle between the two sliders in the Skill', () => {
    render(<PlanetPanel />)
    const a = slider('Longitude'),
      b = slider('Bearing')
    key(a, 'Home')
    key(b, 'ArrowLeft')
    expect([value(a), value(b)]).toEqual([359, 359])
    key(b, 'PageUp')
    expect(value(a)).toBe(14)
    key(a, 'End')
    key(a, 'ArrowUp')
    expect(b.getAttribute('aria-valuetext')).toBe('0°')
  })
  it('leaves disabled and controlled bearings to the parent', () => {
    const f = vi.fn()
    render(
      <>
        <Planet disabled label="Frozen" onValueChange={f} />
        <Compass label="Held" value={-45} onValueChange={f} />
      </>,
    )
    key(slider('Frozen'), 'ArrowLeft')
    key(slider('Held'), 'PageDown')
    expect(f.mock.calls).toEqual([[300]])
    expect(value(slider('Held'))).toBe(315)
  })
  it('renders a purely decorative field with no tab stop', () => {
    const { container } = render(<Starfield paused count={50} />)
    expect(container.querySelector('canvas')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('[tabindex]')).toBeNull()
  })
  it('skips unavailable radial actions, wraps keyboard focus and restores the trigger', async () => {
    const f = vi.fn(),
      user = userEvent.setup()
    render(
      <RadialMenu
        label="Tool"
        items={[items[0], { ...items[1], disabled: true }, items[2]]}
        onSelect={f}
      />,
    )
    const trigger = button('Tool')
    await user.click(trigger)
    expect(document.activeElement).toBe(button('A'))
    await user.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(button('C'))
    await user.keyboard('{Enter}')
    expect(f).toHaveBeenCalledWith('C')
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger)
  })
})

describe('Feedback and appearance', () => {
  it('limits the meter and bubble count even on invalid input', () => {
    const { container, rerender } = render(<LiquidGauge label="Air" value={Infinity} bubbles={999} />)
    expect(value(screen.getByRole('meter'))).toBe(0)
    expect(container.querySelectorAll('i')).toHaveLength(60)
    rerender(<LiquidGauge label="Air" value={184} bubbles={-1} />)
    expect(value(screen.getByRole('meter'))).toBe(100)
    expect(container.querySelectorAll('i')).toHaveLength(0)
  })
  it('names only the visible side and keeps controlled sticker state stable', () => {
    const f = vi.fn()
    const { rerender } = render(
      <PeelSticker label="Coupon" reveal="Saved" open={false} onOpenChange={f}>
        Open
      </PeelSticker>,
    )
    fireEvent.click(button(/Open.*Coupon/))
    expect(f).toHaveBeenCalledWith(true)
    expect(selected(button(/Coupon/))).toBe(false)
    rerender(
      <PeelSticker label="Coupon" reveal="Saved" open>
        Open
      </PeelSticker>,
    )
    expect(selected(button(/Saved.*Coupon/))).toBe(true)
    expect(screen.queryByRole('button', { name: /Open/ })).toBeNull()
  })
  it('deduplicates choices and permits deselection at the limit', () => {
    const f = vi.fn()
    render(
      <ChoiceChips
        label="Extras"
        limit={1}
        options={items.map((i) => ({ ...i, value: i.id }))}
        defaultValue={['B', 'B', 'missing']}
        onValueChange={f}
      />,
    )
    expect((button('A') as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(button('B'))
    fireEvent.click(button('C'))
    expect(f.mock.calls).toEqual([[[]], [['C']]])
  })
  it('honors preventDefault and fires the normal click handler once per press', () => {
    const f = vi.fn()
    const { rerender, container } = render(
      <ConfettiButton
        onClick={(e) => {
          f()
          e.preventDefault()
        }}
      >
        Save
      </ConfettiButton>,
    )
    fireEvent.click(button('Save'))
    expect(container.querySelector('i')).toBeNull()
    rerender(
      <ConfettiButton particles={5} colors={[]} onClick={f}>
        Save
      </ConfettiButton>,
    )
    fireEvent.click(button('Save'))
    expect(container.querySelectorAll('i')).toHaveLength(5)
    expect(f).toHaveBeenCalledTimes(2)
  })
})

describe('Reading tools', () => {
  it('allows a keyboard page turn, ignores keys from nested controls and clamps removed pages', () => {
    const { rerender } = render(
      <PageTurn label="Pages" items={[{ ...items[0], content: <button>Pin</button> }, items[1]]} />,
    )
    key(button('Pin'), 'ArrowRight')
    expect((button('Previous page') as HTMLButtonElement).disabled).toBe(true)
    key(screen.getByRole('group', { name: 'A · 1 / 2' }), 'End')
    expect((button('Next page') as HTMLButtonElement).disabled).toBe(true)
    rerender(<PageTurn label="Pages" items={items.slice(0, 1)} />)
    expect(screen.getByText('1 / 1')).toBeTruthy()
    rerender(<PageTurn label="Pages" items={[]} />)
    expect(screen.queryByRole('group')).toBeNull()
  })
  it('roves focus through thumbnails without adding a tab stop for each one', () => {
    render(<Filmstrip label="Gallery" items={items} />)
    key(button('A'), 'End')
    expect(selected(button('C'))).toBe(true)
    expect(document.activeElement).toBe(button('C'))
    expect(screen.getAllByRole('button').map((b) => b.tabIndex)).toEqual([-1, -1, 0])
  })
  it('opens a lens from the keyboard and closes it on Escape', () => {
    render(<Magnifier label="Detail" alt="Wing" src="wing.webp" />)
    const lens = button('Detail')
    key(lens, 'ArrowRight')
    expect(selected(lens)).toBe(true)
    key(lens, 'Escape')
    expect(selected(lens)).toBe(false)
  })
  it('can close a hotspot from its content and return to the same marker', () => {
    render(
      <Hotspots
        label="Figure"
        points={[{ id: 'x', x: 70, y: 30, label: 'Location', detail: <a href="#read">Read</a> }]}
      >
        Map
      </Hotspots>,
    )
    const pin = button(/Location/)
    fireEvent.click(pin)
    expect(pin.getAttribute('aria-expanded')).toBe('true')
    const link = screen.getByRole('link')
    link.focus()
    key(link, 'Escape')
    expect(document.activeElement).toBe(pin)
    expect(screen.queryByRole('link')).toBeNull()
  })
})

describe('Editor primitives', () => {
  it('moves nodes with the keyboard without changing selection or layout supplied by the host', () => {
    const f = vi.fn()
    render(
      <FlowCanvas
        label="Board"
        nodes={[{ id: 'a', label: 'Trim', x: 96, y: 60 }]}
        edges={[{ from: 'a', to: 'missing' }]}
        snap={2}
        onNodesChange={f}
      />,
    )
    key(button('Trim'), 'ArrowRight', true)
    expect(f.mock.calls[0][0][0]).toMatchObject({ x: 100, y: 60 })
    expect(button('Trim').style.left).toBe('96%')
    expect(selected(button('Trim'))).toBe(false)
    fireEvent.click(button('Trim'))
    expect(selected(button('Trim'))).toBe(true)
  })
  it('exposes separator orientation, limits and a reset', () => {
    render(
      <SplitPane
        label="Pane width"
        direction="vertical"
        first="Logs"
        second="Result"
        defaultValue={40}
        min={25}
        max={72}
      />,
    )
    const divider = screen.getByRole('separator')
    expect(divider.getAttribute('aria-orientation')).toBe('horizontal')
    key(divider, 'ArrowDown', true)
    expect(value(divider)).toBe(50)
    key(divider, 'End')
    expect(value(divider)).toBe(72)
    key(divider, 'Home')
    expect(value(divider)).toBe(25)
    fireEvent.doubleClick(divider)
    expect(value(divider)).toBe(40)
  })
  it('supports nested tree traversal, type to focus and independent leaf selection', () => {
    const f = vi.fn()
    render(
      <TreeView
        label="Files"
        items={[{ id: 'root', label: 'Files', children: items }]}
        onValueChange={f}
      />,
    )
    const root = screen.getByRole('treeitem', { name: 'Files' })
    key(root, 'ArrowRight')
    key(root, 'ArrowRight')
    expect(document.activeElement).toBe(screen.getByRole('treeitem', { name: 'A' }))
    key(document.activeElement as HTMLElement, 'c')
    const c = screen.getByRole('treeitem', { name: 'C' })
    expect(document.activeElement).toBe(c)
    expect(c.getAttribute('aria-setsize')).toBe('3')
    key(c, 'Enter')
    key(c, 'ArrowLeft')
    key(root, 'ArrowLeft')
    expect(f.mock.calls).toEqual([['C']])
    expect(document.activeElement).toBe(root)
    expect(screen.getAllByRole('treeitem')).toHaveLength(1)
  })
  it('pauses announcements during inspection without dropping new rows', () => {
    const entries = [{ id: 'a', message: 'First' }]
    const { rerender } = render(<LogStream label="Events" entries={entries} />)
    fireEvent.click(button('Pause scrolling'))
    rerender(<LogStream label="Events" entries={[...entries, { id: 'b', message: 'Next' }]} />)
    expect(screen.getByRole('log').getAttribute('aria-live')).toBe('off')
    expect(within(screen.getByRole('log')).getByText('Next')).toBeTruthy()
    fireEvent.click(button('Follow latest'))
    expect(screen.getByRole('log').getAttribute('aria-live')).toBe('polite')
  })
})

describe('Terrain, traces and time', () => {
  it('constrains zoom and translation, resets with Home and ignores keys from nested inputs', () => {
    const f = vi.fn()
    render(
      <PanZoom label="Map" maxScale={2} defaultValue={{ x: 80, y: 110, scale: 4 }} onValueChange={f}>
        <button>Mark</button>
      </PanZoom>,
    )
    const view = screen.getByRole('group', { name: 'Map · 200%' })
    key(button('Mark'), 'ArrowRight')
    key(view, 'ArrowLeft')
    expect(f).not.toHaveBeenCalled()
    key(view, 'ArrowDown')
    expect(f).toHaveBeenLastCalledWith({ scale: 2, x: 50, y: 43 })
    key(view, 'Home')
    expect(view.getAttribute('aria-label')).toBe('Map · 100%')
  })
  it('supports disabled traces, unusual points and custom amounts', () => {
    const f = vi.fn()
    const { container } = render(
      <PathProgress
        label="Distance"
        points={[]}
        value={120}
        disabled
        onValueChange={f}
        formatValue={(n) => n + ' km'}
      />,
    )
    key(slider('Distance'), 'ArrowLeft')
    expect(slider('Distance').getAttribute('aria-valuetext')).toBe('100 km')
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/)
    expect(f).not.toHaveBeenCalled()
  })
  it('interpolates an elevation reading between samples and supports empty profiles', () => {
    const { rerender } = render(
      <ElevationChart
        label="Climb"
        values={[40, 180, 60]}
        defaultValue={25}
        formatHeight={(n) => n + ' m'}
      />,
    )
    expect(screen.getByText('110 m')).toBeTruthy()
    key(slider('Climb'), 'End')
    expect(screen.getByText('60 m')).toBeTruthy()
    rerender(<ElevationChart label="Climb" values={[]} />)
    expect(slider('Climb').getAttribute('aria-valuetext')).toBe('100% · 0')
  })
  it('uses two-digit 24-hour time and changes the unit without losing the other value', () => {
    const f = vi.fn()
    render(<TimePicker label="Time" defaultValue="09:15" minuteStep={5} onValueChange={f} />)
    const clock = slider('Hours')
    key(clock, 'End')
    key(clock, 'Enter')
    expect(value(slider('Minutes'))).toBe(15)
    key(clock, 'ArrowDown')
    key(clock, 'Home')
    key(clock, 'End')
    expect(f.mock.calls).toEqual([['23:15'], ['23:10'], ['23:00'], ['23:55']])
  })
})
