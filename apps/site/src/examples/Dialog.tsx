import { useState } from 'react'
import { Button, Dialog } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function DialogExample(settings: Settings<'Dialog'>) {
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState(false)
  function save() {
    setSaved(true)
    setOpen(false)
  }
  return (
    <>
      <Button variant="solid" pill onClick={() => setOpen(true)}>
        {saved ? '已保存 · 再次打开' : '打开对话框'}
      </Button>
      <Dialog
        {...settings}
        open={open}
        onOpenChange={setOpen}
        description="确认后，这个示例会切换到已保存状态。"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button onClick={save}>保存</Button>
          </>
        }
      />
    </>
  )
}
