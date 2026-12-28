import { useT } from '../i18n'
import { Envelope } from 'luma-kit-react'
import type { Settings } from '../controls'
export default function EnvelopeExample(settings: Settings<'Envelope'>) {
  const t = useT()
  return (
    <div style={{ maxWidth: 184, width: '100%', paddingTop: 20 }}>
      <Envelope
        label={t('打开来信')}
        defaultOpen={settings.expand}
        color={settings.color}
        seal="P"
        disabled={settings.disabled}
      >
        <span style={{ alignSelf: 'start', paddingTop: 18, font: 'italic 23px Georgia' }}>Bonjour !</span>
      </Envelope>
    </div>
  )
}
