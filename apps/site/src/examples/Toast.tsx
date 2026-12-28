import { useT } from '../i18n'
import { useState } from 'react'
import { Button, Toast } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function ToastExample(settings: Settings<'Toast'>) {
  const t = useT()
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="solid" pill onClick={() => setOpen(!open)}>
        {open ? t('关闭轻提示') : t('显示轻提示')}
      </Button>
      <Toast
        closeLabel={t('关闭提示')}
        open={open}
        onOpenChange={setOpen}
        tone={settings.tone}
        duration={settings.duration * 1000}
      >
        {settings.message}
      </Toast>
    </>
  )
}
