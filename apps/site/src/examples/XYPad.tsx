import { useT } from '../i18n'
import { XYPad } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function XYPadExample(settings: Settings<'XYPad'>) {
  const t = useT()
  return (
    <div style={{ width: 268, maxWidth: '100%' }}>
      <XYPad
        label={t('定位光源')}
        labels={[t('横向'), t('纵向')]}
        defaultValue={[settings.initialX, settings.initialY]}
        grid={settings.grid}
        color={settings.color}
        height={156}
        disabled={settings.disabled}
      />
    </div>
  )
}
