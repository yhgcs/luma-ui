import { useT } from '../i18n'
import { useState } from 'react'
import { Heatmap } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function HeatmapExample(settings: Settings<'Heatmap'>) {
  const t = useT()
  const data = Array.from({ length: 84 }, (_, i) => ({
    label: t('第 {day} 天').replace('{day}', String(i + 1)),
    value: (i * 13 + 3 * i * i + Math.floor(i / 4)) % 27,
  }))
  const [day, select] = useState<number>(settings.defaultIndex)
  return (
    <div style={{ width: 243, maxWidth: '100%', display: 'grid', gap: 12 }}>
      <Heatmap
        label={t('每日练习')}
        data={data}
        rows={Number(settings.rows)}
        color={settings.color}
        index={day}
        onIndexChange={select}
        formatValue={(v) => v + t(' 次')}
      />
      <span style={{ textAlign: 'center', fontSize: 13 }}>
        {data[day].label} {t('· 练习')} {data[day].value} {t('次')}
      </span>
    </div>
  )
}
