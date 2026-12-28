import { useT } from '../i18n'
import { Stepper } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function StepperExample(settings: Settings<'Stepper'>) {
  const t = useT()
  return (
    <Stepper
      labels={{ decrease: t('减少数量'), increase: t('增加数量') }}
      label={t('数量')}
      defaultValue={settings.start}
      max={20}
      step={settings.step}
      disabled={settings.disabled}
    />
  )
}
