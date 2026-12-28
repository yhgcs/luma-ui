import { useT } from '../i18n'
import { useState } from 'react'
import { Button } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function ButtonExample(settings: Settings<'Button'>) {
  const t = useT()
  const [saved, setSaved] = useState(false)
  return (
    <Button {...settings} aria-pressed={saved} onClick={() => setSaved(!saved)}>
      {saved ? t('已收藏 ✓') : t('加入收藏')}
    </Button>
  )
}
