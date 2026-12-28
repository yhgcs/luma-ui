import { useState } from 'react'
import { useT } from '../i18n'
import { WindRose } from 'luma-kit-react'
import type { Settings } from '../controls'
export default function WindRoseExample(settings: Settings<'WindRose'>) {
  const t = useT()
  const [i, set] = useState<number>(settings.defaultValue)
  const data = [12, 28, 18, 5, 8, 20, 10, 14]
  const labels = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  return (
    <div style={{ display: 'grid', width: '100%', maxWidth: 170, textAlign: 'center', gap: 4 }}>
      <WindRose
        {...settings}
        label={t('各方向风速')}
        data={data}
        value={i}
        onValueChange={set}
        labels={labels}
      />
      <output>
        {labels[i]} · {data[i]} km/h
      </output>
    </div>
  )
}
