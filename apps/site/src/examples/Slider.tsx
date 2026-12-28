import { useT } from '../i18n'
import { useState } from 'react'
import { Slider } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function SliderExample(settings: Settings<'Slider'>) {
  const t = useT()
  const step = Number(settings.step)
  const [level, setLevel] = useState(Math.round(settings.start / step) * step)
  return (
    <div style={{ width: 230, maxWidth: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 6 }}>
        <span>{t('音量')}</span>
        <output>{level}%</output>
      </div>
      <Slider
        aria-label={t('音量')}
        step={step}
        value={level}
        onValueChange={setLevel}
        disabled={settings.disabled}
      />
    </div>
  )
}
