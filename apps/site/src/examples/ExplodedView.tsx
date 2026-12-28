import { useState } from 'react'
import { useT } from '../i18n'
import { ExplodedView } from 'luma-kit-react'
import type { Settings } from '../controls'
export default function ExplodedViewExample(settings: Settings<'ExplodedView'>) {
  const t = useT()
  const [value, set] = useState<number>(settings.defaultValue)
  return (
    <div style={{ display: 'grid', placeItems: 'center', width: '100%', maxWidth: 212 }}>
      <ExplodedView
        label={t('分离玻璃与芯片')}
        value={value}
        onValueChange={set}
        tilt={settings.tilt}
        disabled={settings.disabled}
        spread={80}
        layers={['#242431', '#7b7cff', '#c4f9ff99', '#efffff77'].map((color, i) => (
          <div
            key={i}
            style={{
              width: '61%',
              aspectRatio: '1',
              borderRadius: '25%',
              background: 'linear-gradient(135deg,#fff5,transparent 38%,#0002),' + color,
              border: '1px solid #fff9',
              boxShadow: '0 3px 0 ' + color + ',0 12px 24px -6px #1712354d,inset 0 0 4px #fff7',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            {i === 1 ? (
              <span
                style={{
                  border: '1px dashed white',
                  width: '62%',
                  height: '62%',
                  borderRadius: 13,
                  background: '#373895',
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 700,
                  color: 'white',
                }}
              >
                M · 01
              </span>
            ) : i === 3 ? (
              <span
                style={{
                  background: '#fff8',
                  width: '45%',
                  height: '6%',
                  transform: 'translate(25%,-460%) rotate(-15deg)',
                  borderRadius: 12,
                }}
              />
            ) : null}
          </div>
        ))}
      />
      <output style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>{value}%</output>
    </div>
  )
}
