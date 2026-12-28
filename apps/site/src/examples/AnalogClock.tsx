import { useT } from '../i18n'
import { AnalogClock } from 'luma-kit-react'
import type { Settings } from '../controls'
export default function AnalogClockExample(settings: Settings<'AnalogClock'>) {
  const t = useT()
  return (
    <AnalogClock
      label={t('工作室时钟')}
      size={162}
      dial={settings.dial}
      numerals={settings.numerals}
      seconds={settings.live ? undefined : settings.hour * 3600 + 620}
      signature="ATELIER"
    />
  )
}
