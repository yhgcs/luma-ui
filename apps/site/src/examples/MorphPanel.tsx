import { useState } from 'react'
import { useT } from '../i18n'
import { MorphPanel, Switch } from 'luma-kit-react'
import type { Settings } from '../controls'
export default function MorphPanelExample(settings: Settings<'MorphPanel'>) {
  const t = useT()
  const [quiet, set] = useState(false)
  return (
    <MorphPanel defaultOpen={settings.expand} disabled={settings.disabled} summary={t('专注设置')}>
      <Switch label={t('静音通知')} checked={quiet} onCheckedChange={set} />
    </MorphPanel>
  )
}
