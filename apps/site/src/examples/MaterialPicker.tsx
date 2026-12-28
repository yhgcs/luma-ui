import { useT } from '../i18n'
import { MaterialPicker } from 'luma-kit-react'
import type { Settings } from '../controls'
export default function MaterialPickerExample(settings: Settings<'MaterialPicker'>) {
  const t = useT()
  return (
    <MaterialPicker
      disabled={settings.disabled}
      showLabels={settings.showLabels}
      label={t('挑选饰面')}
      items={[
        { label: t('铂银'), value: 'silver', color: '#c0bebb' },
        { label: t('砂金'), value: 'gold', color: '#cfaa75' },
        { label: t('青瓷'), value: 'pearl', color: '#8aa89c', finish: 'pearl' },
        {
          label: t('靛蓝'),
          value: 'loom',
          color: '#475574',
          finish: 'woven',
          disabled: settings.disableLast,
        },
      ]}
    />
  )
}
