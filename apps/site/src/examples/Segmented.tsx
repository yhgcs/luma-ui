import { Segmented } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function SegmentedExample(settings: Settings<'Segmented'>) {
  return (
    <Segmented
      {...settings}
      label="视图范围"
      options={[
        { label: '日', value: 'day' },
        { label: '周', value: 'week' },
        { label: '月', value: 'month' },
      ]}
    />
  )
}
