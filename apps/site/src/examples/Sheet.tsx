import { useT } from '../i18n'
import { useState } from 'react'
import { Button, Sheet, Slider, Switch } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function SheetExample(settings: Settings<'Sheet'>) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [blur, setBlur] = useState(32)
  const [vivid, setVivid] = useState(true)
  return (
    <>
      <Button variant="solid" pill onClick={() => setOpen(true)}>
        {t('打开外观设置')}
      </Button>
      <Sheet
        closeLabel={t('关闭面板')}
        title={t('调整壁纸')}
        open={open}
        onOpenChange={setOpen}
        {...settings}
        footer={
          <Button pill onClick={() => setOpen(false)}>
            {t('完成')}
          </Button>
        }
      >
        <div style={{ display: 'grid', gap: 20 }}>
          <div style={{ height: 168, borderRadius: 20, overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                background: 'conic-gradient(from 35deg,#4b49bd,#ffa38f,#ffebbd,#59b9fa,#4b49bd)',
                filter: `blur(${blur}px) saturate(${vivid ? 1.2 : 0.2})`,
                transform: 'scale(1.55)',
              }}
            />
          </div>
          <Switch label={t('鲜艳模式')} checked={vivid} onCheckedChange={setVivid} />
          <div>
            {t('模糊程度')}　{blur}px
            <Slider aria-label={t('模糊程度')} value={blur} onValueChange={setBlur} max={60} />
          </div>
        </div>
      </Sheet>
    </>
  )
}
