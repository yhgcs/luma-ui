import { useT } from '../i18n'
import { ChoiceChips } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function ChoiceChipsExample(settings: Settings<'ChoiceChips'>) {
  const t = useT()
  const labels = [t('香草'), t('青柠'), t('冰块'), t('薄荷叶'), t('迷迭香'), t('蜜桃')]
  return (
    <div style={{ width: 250, maxWidth: '100%' }}>
      <ChoiceChips
        {...settings}
        defaultValue={['1']}
        label={t('搭配口味')}
        options={labels.map((label, i) => ({ value: String(i), label }))}
      />
    </div>
  )
}
