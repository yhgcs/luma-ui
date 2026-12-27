import { useState } from 'react'
import { Button } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function ButtonExample(settings: Settings<'Button'>) {
  const [saved, setSaved] = useState(false)
  return (
    <Button {...settings} aria-pressed={saved} onClick={() => setSaved(!saved)}>
      {saved ? '已收藏 ✓' : '加入收藏'}
    </Button>
  )
}
