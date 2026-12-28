import { useT } from '../i18n'
import { Dial } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function DialExample(settings: Settings<'Dial'>) {
  const t = useT()
  return (
    <Dial
      label={t('旋转调节亮度')}
      size={settings.diameter}
      defaultValue={settings.start}
      disabled={settings.disabled}
      color={settings.color}
      formatValue={(n) => n + '%'}
    />
  )
}
