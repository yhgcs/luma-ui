import { describe, expect, it, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LightPanel from '../skills/luma-ui/references/LightPanel'
import { NotificationSettings } from '../skills/luma-ui/references/NotificationSettings'

describe('技能配套示例', () => {
  it('keeps the color and brightness of a powered-down light and exposes localized slider names', async () => {
    const user = userEvent.setup()
    render(
      <LightPanel
        labels={{ power: '电源', hue: '色相', saturation: '饱和度', color: '颜色', level: '亮度' }}
      />,
    )
    const level = screen.getByRole('slider', { name: '亮度' })
    level.focus()
    await user.keyboard('{ArrowUp}')
    const hue = screen.getByRole('slider', { name: '色相' })
    hue.focus()
    await user.keyboard('{Home}')
    const power = screen.getByRole('button', { name: '电源' })
    await user.click(power)
    expect([level.tabIndex, hue.tabIndex]).toEqual([-1, -1])
    await user.click(power)
    expect(level.getAttribute('aria-valuenow')).toBe('77')
    expect(hue.getAttribute('aria-valuenow')).toBe('0')
  })
  it('preserves volume and prevents repeated saves. Errors allow retry.', async () => {
    let reject: (e: Error) => void = () => {}
    const save = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise((_, no) => {
            reject = no
          }),
      )
      .mockResolvedValue(undefined)
    const user = userEvent.setup()
    const { unmount } = render(
      <NotificationSettings initial={{ enabled: true, volume: 78 }} onSave={save} />,
    )
    await user.click(screen.getByRole('switch'))
    const slider = screen.getByRole('slider') as HTMLInputElement
    expect(slider.disabled).toBe(true)
    expect(slider.value).toBe('78')
    await user.click(screen.getByText('保存设置'))
    await user.dblClick(screen.getByText('确认保存'))
    expect(save).toHaveBeenCalledOnce()
    expect(save).toHaveBeenCalledWith({ enabled: false, volume: 78 })
    await act(async () => reject(new Error('unavailable')))
    expect(screen.getByRole('alert').textContent).toContain('重试')
    await user.click(screen.getByText('确认保存'))
    expect(save).toHaveBeenCalledTimes(2)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('status').textContent).toBe('设置已保存')
    unmount()
  })
})
