import { useT } from '../i18n'
import { useState } from 'react'
import { Button, Dialog } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function DialogExample(settings: Settings<'Dialog'>) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState(false)
  function save() {
    setSaved(true)
    setOpen(false)
  }
  return (
    <>
      <Button variant="solid" pill onClick={() => setOpen(true)}>
        {saved ? t('已保存 · 再次打开') : t('打开对话框')}
      </Button>
      <Dialog
        closeLabel={t('关闭')}
        {...settings}
        open={open}
        onOpenChange={setOpen}
        description={t('确认后，这个示例会切换到已保存状态。')}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              {t('取消')}
            </Button>
            <Button onClick={save}>{t('保存')}</Button>
          </>
        }
      />
    </>
  )
}
