import { useState } from 'react'
import { useT } from '../i18n'
import { ColorWheel } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function ColorWheelExample(settings: Settings<'ColorWheel'>) {
  const t = useT()
  const [color, paint] = useState<readonly [number, number]>([settings.initialHue, 86])
  return (
    <div
      style={{ display: 'grid', justifyItems: 'center', gap: 13, maxWidth: '100%', paddingInline: 10 }}
    >
      <ColorWheel
        label={t('选择光色')}
        labels={[t('色相'), t('饱和度')]}
        value={color}
        onValueChange={paint}
        lightness={settings.lightness}
        size={settings.size}
        disabled={settings.disabled}
      />
      <span
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 7,
          font: '600 12px ui-monospace, monospace',
        }}
      >
        <i
          style={{
            width: 15,
            height: 15,
            borderRadius: 5,
            background: 'hsl(' + color[0] + ' ' + color[1] + '% ' + settings.lightness + '%)',
          }}
        />
        {color[0]}° · {color[1]}%
      </span>
    </div>
  )
}
