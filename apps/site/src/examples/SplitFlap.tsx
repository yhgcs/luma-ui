import { useState } from 'react'
import { useT } from '../i18n'
import { SplitFlap, Button } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function SplitFlapExample(settings: Settings<'SplitFlap'>) {
  const t = useT()
  const [at, show] = useState(0)
  const parts = [settings.text, '09:45', 'A 07', 'NORD']
  return (
    <div style={{ display: 'grid', gap: 18, justifyItems: 'center', maxWidth: '100%' }}>
      <SplitFlap
        text={Array.from(parts[at]).slice(0, 6).join('')}
        duration={settings.duration}
        size={settings.size}
      />
      <Button variant="secondary" pill size="sm" onClick={() => show((n) => (n + 1) % parts.length)}>
        {t('切换信息')}
      </Button>
    </div>
  )
}
