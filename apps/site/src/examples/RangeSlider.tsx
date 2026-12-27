import { useState } from 'react'
import { RangeSlider } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function RangeSliderExample(settings: Settings<'RangeSlider'>) {
  const [prices, setPrices] = useState<[number, number]>([settings.start, 850])
  return (
    <div style={{ width: 255, maxWidth: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}>
        <span>价格区间</span>
        <b>
          ¥{prices[0]} – ¥{prices[1]}
        </b>
      </div>
      <RangeSlider
        label="价格区间"
        labels={['最低价格', '最高价格']}
        max={1000}
        step={Number(settings.step)}
        value={prices}
        onValueChange={setPrices}
        formatValue={(v) => v + ' 元'}
        disabled={settings.disabled}
      />
    </div>
  )
}
