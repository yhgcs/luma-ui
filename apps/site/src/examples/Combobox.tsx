import { useT } from '../i18n'
import { Combobox } from 'luma-kit-react'
import type { Settings } from '../controls'
export default function ComboboxExample(settings: Settings<'Combobox'>) {
  const t = useT()
  return (
    <Combobox
      label={t('选择城市')}
      placeholder={settings.placeholder}
      disabled={settings.disabled}
      emptyLabel={t('没有匹配的城市')}
      items={[
        { label: t('苏州'), value: 'sz', keywords: ['suzhou'] },
        { label: t('京都'), value: 'kyo', keywords: ['kyoto'] },
        { label: t('伦敦'), value: 'ldn', keywords: ['london'] },
        { label: t('巴黎'), value: 'par', keywords: ['paris'], disabled: settings.disableLast },
      ]}
    />
  )
}
