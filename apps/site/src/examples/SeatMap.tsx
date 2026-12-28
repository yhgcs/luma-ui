import { useT } from '../i18n'
import { SeatMap } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function SeatMapExample(settings: Settings<'SeatMap'>) {
  const t = useT()
  return (
    <SeatMap
      label={t('选择座位')}
      rows={['1', '2', '3', '4'].map((row) => [row + 'A', row + 'B', null, row + 'C', row + 'D'])}
      defaultValue={['2A']}
      limit={settings.limit}
      disabled={settings.disabled}
      unavailable={settings.reserved ? ['1C', '3B', '4D'] : []}
    />
  )
}
