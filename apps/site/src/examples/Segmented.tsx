import { useT } from '../i18n'
import { Segmented } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function SegmentedExample(settings: Settings<'Segmented'>) {
  const t = useT()
  return (
    <Segmented
      {...settings}
      label={t('视图范围')}
      options={[
        { label: t('日'), value: 'day' },
        { label: t('周'), value: 'week' },
        { label: t('月'), value: 'month' },
      ]}
    />
  )
}
