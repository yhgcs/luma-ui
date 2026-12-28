import { useState } from 'react'
import { useT } from '../i18n'
import { PathProgress } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function PathProgressExample(settings: Settings<'PathProgress'>) {
  const t = useT()
  const [value, set] = useState<number>(settings.defaultValue)
  return (
    <div
      style={{
        width: 285,
        maxWidth: '100%',
        background: 'radial-gradient(var(--lu-line) 1px, transparent 1px) 0 0/12px 12px,var(--lu-soft)',
        borderRadius: 15,
        padding: '12px 15px',
        boxSizing: 'border-box',
        textAlign: 'center',
      }}
    >
      <div style={{ height: 108 }}>
        <PathProgress
          label={t('徒步进度')}
          value={value}
          onValueChange={set}
          disabled={settings.disabled}
          thickness={settings.thickness}
          color="#dc5731"
          track="#94a390"
          points={[
            [4, 82],
            [19, 31],
            [33, 47],
            [50, 12],
            [68, 80],
            [81, 58],
            [96, 12],
          ].map(([x, y]) => ({ x, y }))}
        />
      </div>
      <output style={{ font: '13px monospace' }}>{(value * 0.14).toFixed(1)} / 14 km</output>
    </div>
  )
}
