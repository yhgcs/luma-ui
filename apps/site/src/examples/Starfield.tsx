import { useState } from 'react'
import { useT } from '../i18n'
import { Starfield } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function StarfieldExample(settings: Settings<'Starfield'>) {
  const t = useT()
  const [fast, set] = useState(false)
  return (
    <button
      type="button"
      aria-pressed={fast}
      onClick={() => set(!fast)}
      aria-label={t('切换曲速') + ' · ' + (fast ? 12 : settings.speed) + '×'}
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 17,
        width: 295,
        maxWidth: '100%',
        height: 158,
        background: 'radial-gradient(ellipse at 55% 48%,#7f70ff,#26206a 30%,#080e22 80%)',
      }}
    >
      <Starfield {...settings} speed={fast ? 12 : settings.speed} />
      <span
        style={{
          position: 'absolute',
          right: 12,
          bottom: 10,
          color: 'white',
          font: '600 11px monospace',
        }}
      >
        {fast ? '12×' : settings.speed + '×'}
      </span>
    </button>
  )
}
