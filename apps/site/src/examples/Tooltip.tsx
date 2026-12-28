import { useT } from '../i18n'
import { useState } from 'react'
import { Button, Tooltip } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function TooltipExample(settings: Settings<'Tooltip'>) {
  const t = useT()
  const [saved, setSaved] = useState(false)
  return (
    <Tooltip content={saved ? t('取消收藏') : settings.text} side={settings.side} delay={settings.delay}>
      <Button variant="solid" pill aria-pressed={saved} onClick={() => setSaved(!saved)}>
        {saved ? t('已收藏') : t('收藏')}
      </Button>
    </Tooltip>
  )
}
