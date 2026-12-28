import { useT } from '../i18n'
import { useState } from 'react'
import { Button, TextReveal } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function TextRevealExample(settings: Settings<'TextReveal'>) {
  const t = useT()
  const [play, setPlay] = useState(0)
  return (
    <div
      style={{ display: 'grid', justifyItems: 'center', textAlign: 'center', gap: 22, maxWidth: '100%' }}
    >
      <b style={{ fontSize: 28, letterSpacing: '-.04em', lineHeight: 1.25 }}>
        <TextReveal key={play} {...settings} />
      </b>
      <Button variant="secondary" pill size="sm" onClick={() => setPlay(play + 1)}>
        {t('重新播放')}
      </Button>
    </div>
  )
}
