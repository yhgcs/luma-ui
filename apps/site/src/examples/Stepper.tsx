import { Stepper } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function StepperExample(settings: Settings<'Stepper'>) {
  return (
    <Stepper
      label="数量"
      defaultValue={settings.start}
      max={20}
      step={settings.step}
      disabled={settings.disabled}
    />
  )
}
