import { Input } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function InputExample(settings: Settings<'Input'>) {
  return (
    <Input
      label={settings.label}
      placeholder={settings.placeholder}
      error={settings.error ? '请检查显示名称' : undefined}
      disabled={settings.disabled}
    />
  )
}
