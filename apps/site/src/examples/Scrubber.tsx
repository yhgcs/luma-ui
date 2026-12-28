import { useT } from '../i18n'
import { Scrubber } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function ScrubberExample(settings: Settings<'Scrubber'>) {
  const t = useT()
  return (
    <div style={{ width: 280, maxWidth: '100%' }}>
      <Scrubber
        label={t('镜头焦距')}
        defaultValue={settings.start}
        disabled={settings.disabled}
        tickSpacing={settings.tickSpacing}
        formatValue={(n) => n + ' mm'}
      />
    </div>
  )
}
