import { useState } from 'react'
import { Button, Tooltip } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function TooltipExample(settings: Settings<'Tooltip'>) {
  const [saved, setSaved] = useState(false)
  return (
    <Tooltip content={saved ? '取消收藏' : settings.text} side={settings.side} delay={settings.delay}>
      <Button variant="solid" pill aria-pressed={saved} onClick={() => setSaved(!saved)}>
        {saved ? '已收藏' : '收藏'}
      </Button>
    </Tooltip>
  )
}
