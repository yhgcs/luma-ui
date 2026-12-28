import { useState } from 'react'
import { useT } from '../i18n'
import { LiquidGauge } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function LiquidGaugeExample(settings: Settings<'LiquidGauge'>) {
  const t = useT()
  const [v, set] = useState<number>(settings.start)
  return (
    <div style={{ display: 'flex', gap: 18, alignItems: 'center', maxWidth: '100%' }}>
      <LiquidGauge
        value={v}
        label={t('储水量')}
        color={settings.color}
        bubbles={settings.bubbles}
        paused={settings.paused}
        size={126}
      >
        <strong
          style={{
            background: 'white',
            color: '#121327',
            fontSize: 17,
            padding: '6px 10px',
            borderRadius: 22,
          }}
        >
          {v}%
        </strong>
      </LiquidGauge>
      <div style={{ display: 'grid', gap: 6 }}>
        {[90, 50, 20].map((n) => (
          <button
            style={{
              background: 'var(--lu-soft)',
              color: 'var(--lu-ink)',
              padding: '4px 12px',
              fontSize: 14,
              borderRadius: 22,
            }}
            key={n}
            onClick={() => set(n)}
          >
            {n}%
          </button>
        ))}
      </div>
    </div>
  )
}
