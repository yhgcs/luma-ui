import { useState } from 'react'
import { useT } from '../i18n'
import { WeekStrip } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function WeekStripExample(settings: Settings<'WeekStrip'>) {
  const t = useT()
  const [date, pick] = useState(new Date(2026, 8, 16))
  return (
    <div style={{ width: 302, maxWidth: '100%' }}>
      <WeekStrip
        label={t('每周计划')}
        value={date}
        onValueChange={pick}
        locale={settings.locale}
        weekStartsOn={settings.sunday ? 0 : 1}
        marks={settings.dots ? [15, 17, 20].map((d) => new Date(2026, 8, d)) : []}
      />
    </div>
  )
}
