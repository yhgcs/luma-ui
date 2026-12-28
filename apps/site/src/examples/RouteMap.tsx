import { useState } from 'react'
import { useT } from '../i18n'
import { RouteMap } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function RouteMapExample(settings: Settings<'RouteMap'>) {
  const t = useT()
  const stops = ['ZRH', 'INN', 'LNZ', 'VIE']
  const [at, visit] = useState<number>(settings.defaultIndex)
  return (
    <div style={{ width: 312, maxWidth: '100%', textAlign: 'center' }}>
      <RouteMap
        label={t('沿途车站')}
        stops={stops}
        index={at}
        color={settings.color}
        disabled={settings.disabled}
        onIndexChange={visit}
      />
      <b style={{ display: 'block', marginTop: 10 }}>
        {[t('苏黎世'), t('因斯布鲁克'), t('林茨'), t('维也纳')][at]}
      </b>
    </div>
  )
}
