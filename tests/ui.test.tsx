import { useState } from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import {
  Accordion,
  Avatar,
  Badge,
  Button,
  Calendar,
  Card,
  Checkbox,
  Dialog,
  Input,
  Progress,
  Segmented,
  Select,
  Slider,
  Spinner,
  Stepper,
  Switch,
  Tabs,
  Textarea,
  Toast,
  Tooltip,
} from 'luma-kit-react'

describe('基础与语义', () => {
  it('renders the public components without a mounted browser', () => {
    const html = renderToString(
      <Card variant="glass">
        <Button>确认</Button>
        <Avatar name="梅林" />
        <Badge>可用</Badge>
        <Progress value={20} />
        <Spinner />
        <Checkbox />
        <Switch />
        <Input />
        <Textarea />
        <Select />
        <Slider />
        <Stepper label="数量" />
        <Tabs label="设置" items={[]} />
        <Segmented label="长度" options={[]} />
        <Accordion items={[]} />
        <Calendar defaultValue={new Date(2026, 2, 8)} />
        <Dialog open={false} title="编辑" onOpenChange={() => {}} />
        <Toast open={false} onOpenChange={() => {}}>
          完成
        </Toast>
        <Tooltip content="提示">
          <Button>说明</Button>
        </Tooltip>
      </Card>,
    )
    expect(html).toContain('2026年3月')
    expect(html).toContain('梅林')
  })
  it('does not submit forms by default, blocks double actions while loading', async () => {
    const submit = vi.fn((e) => e.preventDefault()),
      click = vi.fn()
    render(
      <form onSubmit={submit}>
        <Button onClick={click}>操作</Button>
        <Button loading onClick={click}>
          加载
        </Button>
        <Button type="submit">提交</Button>
      </form>,
    )
    const user = userEvent.setup()
    await user.click(screen.getByText('操作'))
    await user.click(screen.getByText('加载'))
    expect(click).toHaveBeenCalledTimes(1)
    expect(submit).not.toHaveBeenCalled()
    expect(screen.getByText('加载').getAttribute('aria-busy')).toBe('true')
    await user.click(screen.getByText('提交'))
    expect(submit).toHaveBeenCalledOnce()
  })
  it('falls back after image failure and tries a new image', () => {
    const { rerender, container } = render(<Avatar name="Ada Lovelace" src="old.png" />)
    fireEvent.error(container.querySelector('img')!)
    expect(screen.getByRole('img', { name: 'Ada Lovelace' }).textContent).toBe('AL')
    rerender(<Avatar name="Ada Lovelace" src="updated.png" />)
    expect(container.querySelector('img')?.getAttribute('src')).toBe('updated.png')
  })
  it('reports bounded progress even for invalid inputs', () => {
    const { rerender } = render(<Progress value={150} max={80} />)
    const meter = screen.getByRole('progressbar')
    expect(meter.getAttribute('aria-valuenow')).toBe('80')
    rerender(<Progress value={NaN} max={0} />)
    expect(meter.getAttribute('aria-valuenow')).toBe('0')
    expect(meter.getAttribute('aria-valuemax')).toBe('100')
  })
})

describe('表单交互', () => {
  it('links fields to labels, errors, hints and caller-provided descriptions', async () => {
    render(
      <>
        <span id="intro">账户</span>
        <Input id="who" aria-describedby="intro" label="姓名" hint="名" error="请填写" />
        <Textarea label="备注" hint="可换行" />
        <Select
          label="语言"
          options={[
            { value: 'zh', label: '中文' },
            { value: 'en', label: 'English' },
          ]}
        />
      </>,
    )
    const input = screen.getByLabelText('姓名')
    expect(input.getAttribute('aria-describedby')).toBe('intro who-hint')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(screen.getByRole('alert').textContent).toBe('请填写')
    expect(screen.queryByText('名')).toBeNull()
    const note = screen.getByLabelText('备注')
    expect(document.getElementById(note.getAttribute('aria-describedby')!)?.textContent).toBe('可换行')
    await userEvent.setup().selectOptions(screen.getByLabelText('语言'), 'en')
    expect((screen.getByLabelText('语言') as HTMLSelectElement).value).toBe('en')
  })
  it('uses native form data and keyboard for switches and checkboxes', async () => {
    const on = vi.fn()
    const { container } = render(
      <form>
        <Switch label="提醒" name="notify" onCheckedChange={on} />
        <Checkbox name="save" label="保存" defaultChecked />
        <Checkbox label="禁用" disabled />
      </form>,
    )
    const user = userEvent.setup()
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('switch'))
    await user.keyboard(' ')
    expect(on).toHaveBeenCalledWith(true)
    await user.click(screen.getByText('保存'))
    expect(Array.from(new FormData(container.querySelector('form')!).entries())).toEqual([
      ['notify', 'on'],
    ])
  })
  it('respects parent state for controlled toggle and range', () => {
    const change = vi.fn()
    render(
      <>
        <Switch aria-label="只读" checked={false} onCheckedChange={change} />
        <Slider aria-label="宽度" value={42} onValueChange={change} />
      </>,
    )
    fireEvent.click(screen.getByRole('switch'))
    expect((screen.getByRole('switch') as HTMLInputElement).checked).toBe(false)
    const range = screen.getByRole('slider') as HTMLInputElement
    fireEvent.change(range, { target: { value: 77 } })
    expect(change.mock.calls).toEqual([[true], [77]])
    expect(range.valueAsNumber).toBe(42)
  })
  it('maps nonzero minimums to relative fills', () => {
    render(<Slider aria-label="角度" min={-20} max={20} step={0.5} defaultValue={0} />)
    const slider = screen.getByRole('slider')
    expect(slider.style.getPropertyValue('--lu-fill')).toBe('50%')
    fireEvent.change(slider, { target: { value: '10' } })
    expect(slider.style.getPropertyValue('--lu-fill')).toBe('75%')
  })
  it('steps precisely and clamps typed numbers while allowing Escape', async () => {
    const user = userEvent.setup()
    render(<Stepper label="长度" step={0.1} min={0} max={1} defaultValue={0.2} />)
    const field = screen.getByRole('spinbutton') as HTMLInputElement
    await user.click(screen.getByLabelText('增加长度'))
    expect(field.valueAsNumber).toBe(0.3)
    await user.clear(field)
    await user.type(field, '9{Escape}')
    expect(field.valueAsNumber).toBe(0.3)
    await user.clear(field)
    await user.type(field, '9{Enter}')
    expect(field.valueAsNumber).toBe(1)
    expect((screen.getByLabelText('增加长度') as HTMLButtonElement).disabled).toBe(true)
  })
})

describe('导航与反馈', () => {
  const items = [
    { value: 'first', label: '甲', content: '第一' },
    { value: 'second', label: '乙', disabled: true, content: '第二' },
    { value: 'third', label: '丙', content: '第三' },
  ]
  it('moves across enabled segments and wraps with a single tab stop', async () => {
    render(<Segmented label="选择" options={items} />)
    const user = userEvent.setup()
    await user.tab()
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement?.textContent).toBe('丙')
    expect(screen.getByRole('radio', { checked: true }).textContent).toBe('丙')
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement?.textContent).toBe('甲')
    expect(screen.getAllByRole('radio').map((b) => b.tabIndex)).toEqual([0, -1, -1])
  })
  it('keeps tabpanels associated and hides inactive content', async () => {
    render(<Tabs label="内容" items={items} />)
    const user = userEvent.setup()
    await user.tab()
    await user.keyboard('{End}')
    const active = screen.getByRole('tab', { selected: true })
    expect(active.textContent).toBe('丙')
    expect(active.getAttribute('aria-controls')).toBe(screen.getByRole('tabpanel').id)
    expect(screen.getByRole('tabpanel').textContent).toBe('第三')
    await user.keyboard('{Home}')
    expect(screen.getByRole('tabpanel').textContent).toBe('第一')
  })
  it('supports single and multiple accordion panels', async () => {
    const data = items.map((i) => ({ ...i, title: i.label }))
    const { rerender } = render(<Accordion items={data} />)
    const user = userEvent.setup()
    await user.click(screen.getByText('甲'))
    await user.click(screen.getByText('丙'))
    expect(screen.getAllByRole('region')).toHaveLength(1)
    expect(screen.getByRole('region').textContent).toBe('第三')
    rerender(<Accordion items={data} multiple />)
    await user.click(screen.getByText('甲'))
    expect(screen.getAllByRole('region')).toHaveLength(2)
  })
  it('opens a tooltip on focus and dismisses it with Escape', async () => {
    render(
      <Tooltip content="另存为">
        <Button>保存</Button>
      </Tooltip>,
    )
    const user = userEvent.setup()
    await user.tab()
    expect(screen.getByRole('button').getAttribute('aria-describedby')).toBe(
      screen.getByRole('tooltip').id,
    )
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('tooltip')).toBeNull()
  })
  it('pauses automatic dismissal while hovering and supports a persistent notification', () => {
    vi.useFakeTimers()
    try {
      const onOpenChange = vi.fn()
      const { rerender } = render(
        <Toast open onOpenChange={onOpenChange} duration={100}>
          完成
        </Toast>,
      )
      fireEvent.mouseEnter(screen.getByRole('status').parentElement!)
      vi.advanceTimersByTime(101)
      expect(onOpenChange).not.toHaveBeenCalled()
      fireEvent.mouseLeave(screen.getByRole('status').parentElement!)
      vi.advanceTimersByTime(101)
      expect(onOpenChange).toHaveBeenCalledWith(false)
      rerender(
        <Toast open onOpenChange={onOpenChange} duration={0}>
          完成
        </Toast>,
      )
      vi.advanceTimersByTime(5000)
      expect(onOpenChange).toHaveBeenCalledTimes(1)
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('日历', () => {
  it('handles leap years and returns a fresh date after keyboard confirmation', async () => {
    const date = new Date(2024, 0, 31, 7)
    const change = vi.fn()
    render(<Calendar defaultValue={date} onValueChange={change} />)
    screen.getByText('31').focus()
    await userEvent.setup().keyboard('{PageDown}')
    expect(document.activeElement?.textContent).toBe('29')
    expect(change).not.toHaveBeenCalled()
    await userEvent.setup().keyboard('{Enter}')
    expect(change).toHaveBeenLastCalledWith(new Date(2024, 1, 29, 12))
    expect(date.getHours()).toBe(7)
    expect(date.getMonth()).toBe(0)
  })
  it('is controlled across year boundaries and honors the first weekday', async () => {
    function Wrapper() {
      const [date, change] = useState(new Date(2025, 11, 31))
      return <Calendar weekStartsOn={0} value={date} onValueChange={change} />
    }
    render(<Wrapper />)
    expect(screen.getAllByRole('columnheader')[0].textContent).toBe('日')
    screen.getByText('31').focus()
    await userEvent.setup().keyboard('{ArrowRight}{Enter}')
    expect(screen.getByRole('gridcell', { selected: true }).textContent).toBe('1')
    expect(screen.getByText('2026年1月')).toBeTruthy()
    expect(document.activeElement).toBe(screen.getByText('1'))
  })
})
