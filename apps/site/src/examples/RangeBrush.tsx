import { useState } from 'react'
import { useT } from '../i18n'
import { RangeBrush } from 'luma-kit-react'
import type { Settings } from '../controls'
export default function RangeBrushExample(settings: Settings<'RangeBrush'>) {
  const t = useT()
  const [range, set] = useState<[number, number]>([settings.start, 17])
  const time = (n: number) => String(n).padStart(2, '0') + ':00'
  return (
    <div style={{ display: 'grid', width: '94%', gap: 16, fontSize: 13, textAlign: 'center' }}>
      <RangeBrush
        data={[4, 3, 2, 3, 5, 4, 6, 8, 6, 5, 6, 6, 9, 8, 10, 7, 5, 4, 6, 4, 3, 2, 4, 3]}
        value={range}
        onValueChange={set}
        labels={[t('起始时刻'), t('结束时刻')]}
        accent={settings.accent}
        disabled={settings.disabled}
        formatValue={time}
      />
      <output>
        {time(range[0])} – {time(range[1])}
      </output>
    </div>
  )
}
