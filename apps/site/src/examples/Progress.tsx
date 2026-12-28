import { useT } from '../i18n'
import { Progress } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function ProgressExample(settings: Settings<'Progress'>) {
  const t = useT()
  return (
    <div style={{ width: 220, maxWidth: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 14 }}>
        <span>{t('同步进度')}</span>
        <span>{settings.value}%</span>
      </div>
      <Progress aria-label={t('同步进度')} {...settings} />
    </div>
  )
}
