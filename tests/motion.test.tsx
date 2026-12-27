import { describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import {
  ActionMenu,
  ActivityRings,
  CardStack,
  ColorSwatch,
  Dial,
  Dock,
  FlipCard,
  Heatmap,
  ImageCompare,
  MagneticButton,
  RangeSlider,
  Rating,
  Reaction,
  RollingNumber,
  Steps,
  TextReveal,
  TiltCard,
  TrendChart,
  Waveform,
} from 'luma-kit-react'
import { scaleFor } from '../packages/ui/src/gestures'
import { Example } from '../apps/site/src/Example'
import { catalog } from '../apps/site/src/catalog'

describe('Motion and SSR', () => {
  it('renders the entire catalog on the server without event-time dependencies', () => {
    for (const item of catalog) expect(renderToString(<Example name={item.name} />)).not.toBe('')
  })
  it('handles keyboard activation, disabled controls and compressed graphemes', async () => {
    const user = userEvent.setup()
    const click = vi.fn()
    const { container } = render(
      <>
        <MagneticButton onClick={click}>保存</MagneticButton>
        <TiltCard disabled>记录</TiltCard>
        <FlipCard front="正面" back="背面" label="翻面" />
        <Reaction label="标记" count={8} />
        <TextReveal text="自👩🏽‍💻然" />
      </>,
    )
    await user.tab()
    await user.keyboard('{Enter}')
    expect(click).toHaveBeenCalledOnce()
    await user.tab()
    await user.keyboard(' ')
    expect(screen.getByRole('button', { name: /翻面.*背面/ }).getAttribute('aria-pressed')).toBe('true')
    await user.tab()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('button', { name: '标记 8' }).getAttribute('aria-pressed')).toBe('true')
    expect(container.querySelectorAll('.lu-reaction-burst i')).toHaveLength(10)
    expect(container.querySelectorAll('.lu-reveal [aria-hidden] span')).toHaveLength(3)
    expect(container.querySelector('.lu-paused')).toBeTruthy()
  })
  it('keeps controlled cards and reactions tied to their external state', async () => {
    const change = vi.fn(),
      like = vi.fn()
    const user = userEvent.setup()
    render(
      <>
        <CardStack
          label="风景"
          index={0}
          items={[
            { id: '1', content: '海岛' },
            { id: '2', content: '雪山' },
            { id: '3', content: '草原' },
          ]}
          onIndexChange={change}
        />
        <Reaction label="喜欢" active={false} onActiveChange={like} />
      </>,
    )
    await user.click(screen.getByRole('button', { name: '上一张' }))
    expect(change).toHaveBeenLastCalledWith(2)
    await user.keyboard('{ArrowRight}')
    expect(change).toHaveBeenLastCalledWith(1)
    expect(screen.getByText('海岛').getAttribute('aria-hidden')).toBe('false')
    const heart = screen.getByRole('button', { name: '喜欢' })
    await user.click(heart)
    expect(like).toHaveBeenCalledWith(true)
    expect(heart.getAttribute('aria-pressed')).toBe('false')
  })
})

describe('Creative input controls', () => {
  it('normalizes fractional scales and degenerate ranges', () => {
    const scale = scaleFor({ min: -0.2, max: 0.55, step: 0.1 })
    expect(scale.snap(0.108)).toBe(0.1)
    expect(scale.toValue(2)).toBe(0.55)
    expect(scale.toValue(-2)).toBe(-0.2)
    expect(scaleFor({ min: 3, max: 2 }).ratio(3)).toBe(0)
    expect(scaleFor({ min: 0, max: 0 }).toValue(0.9)).toBe(0)
  })
  it('handles fine steps, page jumps, Home, End and disabled dials', async () => {
    const user = userEvent.setup()
    const next = vi.fn()
    const { rerender } = render(
      <Dial
        label="增益"
        min={-1}
        max={1}
        step={0.1}
        defaultValue={0.2}
        onValueChange={next}
        formatValue={(n) => n + ' db'}
      />,
    )
    await user.tab()
    await user.keyboard('{ArrowUp}')
    expect(screen.getByRole('slider').getAttribute('aria-valuetext')).toBe('0.3 db')
    await user.keyboard('{PageDown}')
    expect(next).toHaveBeenLastCalledWith(-0.7)
    await user.keyboard('{Home}{End}')
    expect(next).toHaveBeenLastCalledWith(1)
    rerender(<Dial label="增益" disabled onValueChange={next} />)
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'End' })
    expect(next).toHaveBeenCalledTimes(4)
  })
  it('enforces linked limits while keeping both range endpoints focusable', async () => {
    const user = userEvent.setup()
    const fn = vi.fn()
    render(<RangeSlider label="价格" defaultValue={[70, 20]} onValueChange={fn} />)
    const low = screen.getByRole('slider', { name: '下限' })
    const high = screen.getByRole('slider', { name: '上限' })
    expect(low.getAttribute('aria-valuenow')).toBe('20')
    await user.tab()
    await user.keyboard('{End}')
    expect(fn).toHaveBeenCalledWith([70, 70])
    expect(high.getAttribute('aria-valuemin')).toBe('70')
    await user.tab()
    await user.keyboard('{Home}{ArrowRight}')
    expect(document.activeElement).toBe(high)
    expect(fn).toHaveBeenLastCalledWith([70, 71])
  })
  it('uses native radio state, skips disabled swatches and handles a keyboard rating', async () => {
    const user = userEvent.setup(),
      onChange = vi.fn()
    render(
      <>
        <ColorSwatch
          label="风格"
          options={[
            { label: '灰', color: '#666', value: 'gray' },
            { label: '红', color: '#c11', value: 'red', disabled: true },
            { label: '蓝', color: '#16a', value: 'blue' },
          ]}
          onValueChange={onChange}
        />
        <Rating label="评分" defaultValue={3} />
      </>,
    )
    await user.tab()
    await user.keyboard('{ArrowRight}')
    expect(onChange).toHaveBeenCalledWith('blue')
    await user.tab()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('radio', { name: '4 星', checked: true })).toBeTruthy()
  })
  it('exposes percentage, double-click reset and audio progress in seconds', async () => {
    const user = userEvent.setup()
    render(
      <>
        <ImageCompare label="对比" before="原" after="后" defaultValue={20} />
        <Waveform label="定位" samples={[0, 0.2, 1]} max={30} step={0.5} defaultValue={7} />
      </>,
    )
    const preview = screen.getByRole('slider', { name: '对比' })
    await user.tab()
    await user.keyboard('{PageUp}')
    expect(preview.getAttribute('aria-valuenow')).toBe('30')
    fireEvent.doubleClick(preview)
    expect(preview.getAttribute('aria-valuenow')).toBe('50')
    await user.tab()
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('slider', { name: '定位' }).getAttribute('aria-valuenow')).toBe('6.5')
  })
})

describe('Charts and navigation', () => {
  const data = Array.from({ length: 14 }, (_, i) => ({ label: 'Day ' + i, value: i % 5 }))
  it('formats numbers and announces numeric goals without rendering extra zeroes', () => {
    const { container } = render(
      <>
        <RollingNumber value={-1234.56} decimals={2} locale="en-US" />
        <RollingNumber value={3} minDigits={2} />
        <ActivityRings label="练习" rings={[{ label: '阅读', value: 50, max: 80, color: 'red' }]} />
      </>,
    )
    expect(container.querySelector('.lu-number')!.textContent).toContain('-1,234.56')
    expect(screen.getByText('03')).toBeTruthy()
    expect(screen.getByRole('img', { name: '练习，阅读 50 / 80' })).toBeTruthy()
  })
  it('supports direct selection and date navigation and reflects an empty dataset', async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <>
        <TrendChart label="图表" data={data} />
        <Heatmap label="活动" data={data} />
      </>,
    )
    await user.tab()
    await user.keyboard('{Home}{ArrowRight}')
    expect(screen.getByRole('slider').getAttribute('aria-valuetext')).toBe('Day 1 1')
    await user.tab()
    await user.keyboard('{ArrowLeft}{ArrowUp}')
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Day 5 · 0')
    expect(screen.getByRole('button', { pressed: true })).toBe(document.activeElement)
    rerender(<TrendChart label="无记录" data={[]} />)
    expect(screen.queryByRole('slider')).toBeNull()
    expect(screen.getByText('无记录 · —')).toBeTruthy()
  })
  it('separates moving and activating a tool, and only allows returning to completed steps', async () => {
    const user = userEvent.setup(),
      choose = vi.fn(),
      back = vi.fn()
    render(
      <>
        <Dock
          label="工具"
          items={['A', 'B', 'C'].map((label) => ({
            label,
            value: label,
            icon: label,
            disabled: label === 'B',
          }))}
          onValueChange={choose}
        />
        <Steps current={1} label="进度" items={['添加', '确认', '提交']} onStepChange={back} />
      </>,
    )
    await user.tab()
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement?.getAttribute('aria-label')).toBe('C')
    expect(choose).not.toHaveBeenCalled()
    await user.keyboard('{Enter}')
    expect(choose).toHaveBeenCalledWith('C')
    const list = screen.getByRole('list')
    expect(within(list).getAllByRole('button')).toHaveLength(1)
    await user.click(within(list).getByRole('button'))
    expect(back).toHaveBeenCalledWith(0)
  })
  it('moves within an action menu, skips disabled items and restores its trigger', async () => {
    const user = userEvent.setup(),
      selected = vi.fn()
    render(
      <ActionMenu
        trigger="排序"
        label="排序"
        items={[
          { label: 'Name', value: 'name' },
          { label: 'Date', value: 'date', disabled: true },
          { label: 'Size', value: 'size' },
        ]}
        onSelect={selected}
      />,
    )
    const button = screen.getByRole('button')
    await user.tab()
    await user.keyboard('{ArrowUp}')
    expect(document.activeElement?.textContent).toBe('Size')
    await user.keyboard('{ArrowUp}')
    expect(document.activeElement?.textContent).toBe('Name')
    await user.keyboard('{Escape}')
    expect(document.activeElement).toBe(button)
    expect(screen.queryByRole('menu')).toBeNull()
    await user.click(button)
    await user.keyboard('{End}{Enter}')
    expect(selected).toHaveBeenCalledOnce()
    expect(selected).toHaveBeenCalledWith('size')
    expect(document.activeElement).toBe(button)
  })
})
