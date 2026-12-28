import { useState } from 'react'
import { useT } from '../i18n'
import { SpritePlayer } from 'luma-kit-react'
import type { Settings } from '../controls'
export default function SpritePlayerExample(settings: Settings<'SpritePlayer'>) {
  const t = useT()
  const [key, replay] = useState(0)
  const frames = Array.from({ length: 6 }, (_, i) =>
    Array.from({ length: 144 }, (_, k) => {
      const x = k % 12,
        y = Math.floor(k / 12) + Math.round(Math.sin((i * Math.PI) / 10) * 3)
      if (y === 9 && (x === 3 || x === 7)) return '#212239'
      if ((x === 4 || x === 7) && y === 7) return '#302549'
      if ((x === 3 || x === 8) && y === 8) return '#f48478'
      return (x > 1 && x < 10 && y >= 6 && y <= 8) ||
        (y === 5 && x >= 3 && x <= 8) ||
        (y === 4 && (x === 3 || x === 8))
        ? '#ffb728'
        : ''
    }),
  )
  return (
    <button
      type="button"
      aria-label={t('重新播放')}
      onClick={() => replay((n) => n + 1)}
      style={{
        width: 154,
        maxWidth: '100%',
        borderRadius: 20,
        background: '#262133',
        padding: 0,
        cursor: 'pointer',
        border: 0,
      }}
    >
      <SpritePlayer label={t('跳动的精灵')} key={key} {...settings} frames={frames} />
    </button>
  )
}
