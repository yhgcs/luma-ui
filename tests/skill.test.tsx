import { describe, expect, it, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NotificationSettings } from '../skills/luma-ui/references/NotificationSettings'

describe('技能配套示例', () => {
  it('preserves volume and prevents repeated saves. Errors allow retry.', async () => {
    const dialogs = HTMLDialogElement.prototype
    const original = { open: dialogs.showModal, close: dialogs.close }
    dialogs.showModal = function () {
      this.open = true
    }
    dialogs.close = function () {
      this.open = false
    }
    try {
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
    } finally {
      dialogs.showModal = original.open
      dialogs.close = original.close
    }
  })
})
