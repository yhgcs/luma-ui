import { useT } from '../i18n'
import { WheelPicker } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function WheelPickerExample(settings: Settings<'WheelPicker'>) {
  const t = useT()
  return (
    <div style={{ width: 162, maxWidth: '100%' }}>
      <WheelPicker
        label={t('出发时间')}
        items={['07∶15', '08∶05', '09∶40', '11∶20', '12∶55', '15∶40', '17∶30']}
        itemHeight={32}
        rows={Number(settings.rows) as 3 | 5 | 7}
        defaultIndex={settings.defaultIndex}
        disabled={settings.disabled}
      />
    </div>
  )
}
