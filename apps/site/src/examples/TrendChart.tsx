import { useT } from '../i18n'
import { useState } from 'react'
import { Button, TrendChart } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function TrendChartExample(settings: Settings<'TrendChart'>) {
  const t = useT()
  const [week, setWeek] = useState(false)
  const data = (week ? [48, 78, 61, 39, 83, 72, 94] : [36, 47, 32, 67, 62, 91, 78]).map((value, i) => ({
    label: t('周一 周二 周三 周四 周五 周六 周日').split(' ')[i],
    value,
  }))
  return (
    <div style={{ width: 295, maxWidth: '100%', display: 'grid', justifyItems: 'center', gap: 8 }}>
      <TrendChart label={t('每日阅读')} data={data} formatValue={(n) => n + t(' 分钟')} {...settings} />
      <Button variant="secondary" size="sm" pill onClick={() => setWeek(!week)}>
        {week ? t('查看本周') : t('查看上周')}
      </Button>
    </div>
  )
}
