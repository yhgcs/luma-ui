import { useT } from '../i18n'
import { ElevationChart } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function ElevationChartExample(settings: Settings<'ElevationChart'>) {
  const t = useT()
  return (
    <div style={{ width: 282, maxWidth: '90%' }}>
      <ElevationChart
        label={t('沿途海拔')}
        {...settings}
        color="var(--lu-success)"
        formatHeight={(n) => Math.round(n) + ' m'}
        values={[
          220, 255, 322, 286, 308, 330, 412, 488, 445, 471, 464, 552, 490, 423, 397, 436, 424, 305, 323,
          264, 220,
        ]}
      />
    </div>
  )
}
