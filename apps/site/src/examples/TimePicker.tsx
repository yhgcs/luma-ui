import { useT } from '../i18n'
import { TimePicker } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function TimePickerExample(settings: Settings<'TimePicker'>) {
  const t = useT()
  return (
    <TimePicker
      label={t('出发时间')}
      labels={{ hour: t('小时'), minute: t('分钟') }}
      defaultValue="08:30"
      minuteStep={settings.everyFive ? 5 : 1}
      size={settings.size}
      disabled={settings.disabled}
    />
  )
}
