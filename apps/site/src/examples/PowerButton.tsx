import { useState } from 'react'
import { useT } from '../i18n'
import { PowerButton } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function PowerButtonExample(settings: Settings<'PowerButton'>) {
  const t = useT()
  const [on, toggle] = useState<boolean>(settings.defaultPressed)
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 13 }}>
      <PowerButton {...settings} label={t('台灯电源')} pressed={on} onPressedChange={toggle} />
      <small style={{ fontSize: 13, fontWeight: 550 }}>{on ? t('已开启') : t('已关闭')}</small>
    </div>
  )
}
