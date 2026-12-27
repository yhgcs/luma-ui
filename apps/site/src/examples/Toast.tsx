import { useState } from 'react'
import { Button, Toast } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function ToastExample(settings: Settings<'Toast'>) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="solid" pill onClick={() => setOpen(!open)}>
        {open ? '关闭轻提示' : '显示轻提示'}
      </Button>
      <Toast open={open} onOpenChange={setOpen} tone={settings.tone} duration={settings.duration * 1000}>
        {settings.message}
      </Toast>
    </>
  )
}
