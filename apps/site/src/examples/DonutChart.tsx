import { useT } from '../i18n'
import { DonutChart } from 'luma-kit-react'
import type { Settings } from '../controls'
export default function DonutChartExample(settings: Settings<'DonutChart'>) {
  const t = useT()
  return (
    <div style={{ width: 178, maxWidth: '100%' }}>
      <DonutChart
        {...settings}
        label={t('用电占比')}
        formatValue={(n) => n + '%'}
        defaultValue="a"
        data={[
          { id: 'a', label: t('照明'), value: 45 },
          { id: 'b', label: t('温控'), value: 32 },
          { id: 'c', label: t('储能'), value: 23 },
        ]}
      />
    </div>
  )
}
