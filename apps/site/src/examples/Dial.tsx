import { Dial } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function DialExample(settings: Settings<'Dial'>) {
  return (
    <Dial
      label="旋转调节亮度"
      size={settings.diameter}
      defaultValue={settings.start}
      disabled={settings.disabled}
      color={settings.color}
      formatValue={(n) => n + '%'}
    />
  )
}
