import { useT } from '../i18n'
import { Input } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function InputExample(settings: Settings<'Input'>) {
  const t = useT()
  return (
    <Input
      label={settings.label}
      placeholder={settings.placeholder}
      error={settings.error ? t('请检查显示名称') : undefined}
      disabled={settings.disabled}
    />
  )
}
