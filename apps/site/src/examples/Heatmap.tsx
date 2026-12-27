import { useState } from 'react'
import { Heatmap } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function HeatmapExample(settings: Settings<'Heatmap'>) {
  const data = Array.from({ length: 84 }, (_, i) => ({
    label: '第 ' + (i + 1) + ' 天',
    value: (i * 13 + 3 * i * i + Math.floor(i / 4)) % 27,
  }))
  const [day, select] = useState<number>(settings.defaultIndex)
  return (
    <div style={{ width: 243, maxWidth: '100%', display: 'grid', gap: 12 }}>
      <Heatmap
        label="每日练习"
        data={data}
        rows={Number(settings.rows)}
        color={settings.color}
        index={day}
        onIndexChange={select}
        formatValue={(v) => v + ' 次'}
      />
      <span style={{ textAlign: 'center', fontSize: 13 }}>
        {data[day].label} · 练习 {data[day].value} 次
      </span>
    </div>
  )
}
