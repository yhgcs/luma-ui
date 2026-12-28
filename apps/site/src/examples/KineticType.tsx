import { useState } from 'react'
import { useT } from '../i18n'
import { KineticType, Button } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function KineticTypeExample(settings: Settings<'KineticType'>) {
  const t = useT()
  const [run, replay] = useState(0)
  return (
    <div style={{ width: 300, maxWidth: '100%', textAlign: 'center', overflow: 'hidden' }}>
      <div
        style={{
          display: 'grid',
          placeItems: 'center',
          height: 120,
          fontSize: Math.max(14, Math.min(42, 219 / Math.max(1, settings.text.length))),
          fontWeight: 850,
          letterSpacing: '-.055em',
        }}
      >
        <KineticType
          key={run}
          effect={settings.effect}
          text={Array.from(settings.text).slice(0, 14).join('')}
          amplitude={settings.amplitude / 100}
          duration={settings.duration}
        />
      </div>
      <Button pill variant="secondary" size="sm" onClick={() => replay((n) => n + 1)}>
        {t('重新播放')}
      </Button>
    </div>
  )
}
