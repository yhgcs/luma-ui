import { useT } from '../i18n'
import { LevelFader } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function LevelFaderExample(settings: Settings<'LevelFader'>) {
  const t = useT()
  const gains = [45, settings.start, 60]
  return (
    <div style={{ display: 'flex', gap: 17 }}>
      {gains.map((gain, i) => (
        <LevelFader
          key={i}
          label={t('声道') + ' ' + (i + 1)}
          color={settings.color}
          disabled={settings.disabled}
          height={116}
          defaultValue={gain}
          segments={settings.segments}
          formatValue={(n) => n + '%'}
        />
      ))}
    </div>
  )
}
