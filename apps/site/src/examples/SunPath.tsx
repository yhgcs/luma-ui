import { useState } from 'react'
import { useT } from '../i18n'
import { SunPath } from 'luma-kit-react'
import type { Settings } from '../controls'
export default function SunPathExample(settings: Settings<'SunPath'>) {
  const t = useT()
  const [hour, set] = useState<number>(settings.defaultValue)
  return (
    <>
      <SunPath {...settings} label={t('日照时刻')} value={hour} onValueChange={set} />
      <output style={{ fontVariantNumeric: 'tabular-nums' }}>
        {String(Math.floor(hour)).padStart(2, '0')}:{String((hour % 1) * 60).padStart(2, '0')}
      </output>
    </>
  )
}
