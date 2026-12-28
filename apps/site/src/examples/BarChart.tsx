import { useT } from '../i18n'
import { BarChart } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function BarChartExample(settings: Settings<'BarChart'>) {
  const t = useT()
  const days = [t('周一'), t('周二'), t('周三'), t('周四'), t('周五'), t('周六'), t('周日')]
  return (
    <div style={{ width: 284, maxWidth: '100%' }}>
      <BarChart
        label={t('每日变化')}
        height={settings.height}
        color={settings.color}
        defaultIndex={settings.defaultIndex}
        data={[34, 68, 47, 85, 58, 40, 72].map((n, i) => ({
          label: days[i],
          value: settings.negative ? n - 54 : n,
        }))}
      />
    </div>
  )
}
