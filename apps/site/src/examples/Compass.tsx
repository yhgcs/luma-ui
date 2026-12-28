import { useT } from '../i18n'
import { Compass } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function CompassExample(settings: Settings<'Compass'>) {
  const t = useT()
  return (
    <div style={{ width: 298, maxWidth: '100%' }}>
      <Compass label={t('观测方向')} defaultValue={settings.defaultValue} disabled={settings.disabled} />
    </div>
  )
}
