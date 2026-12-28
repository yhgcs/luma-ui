import { useT } from '../i18n'
import { useState } from 'react'
import { ColorSwatch } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function ColorSwatchExample(settings: Settings<'ColorSwatch'>) {
  const t = useT()
  const colors = [
    { label: t('珊瑚'), value: 'coral', color: '#e98d7c' },
    { label: t('杏仁'), value: 'almond', color: '#ebd9c1' },
    { label: t('松石'), value: 'jade', color: '#639188' },
    { label: t('星云'), value: 'cloud', color: '#8083b9' },
    { label: t('曜石'), value: 'stone', color: '#333439' },
  ]
  const [color, choose] = useState<string>(settings.defaultValue)
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 16, maxWidth: '100%' }}>
      <ColorSwatch
        label={t('产品颜色')}
        value={color}
        onValueChange={choose}
        options={colors}
        size={settings.size}
        disabled={settings.disabled}
      />
      <span style={{ fontSize: 14 }}>{colors.find((item) => item.value === color)?.label}</span>
    </div>
  )
}
