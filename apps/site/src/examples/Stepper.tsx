import { useT } from '../i18n'
import { Stepper } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function StepperExample(settings: Settings<'Stepper'>) {
  const t = useT()
  return (
    <div
      ref={(container) => {
        const [minus, plus] = container?.querySelectorAll('button') ?? []
        minus?.setAttribute('aria-label', t('减少数量'))
        plus?.setAttribute('aria-label', t('增加数量'))
      }}
    >
      <Stepper
        label={t('数量')}
        defaultValue={settings.start}
        max={20}
        step={settings.step}
        disabled={settings.disabled}
      />
    </div>
  )
}
