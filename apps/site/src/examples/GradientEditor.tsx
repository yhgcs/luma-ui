import { useT } from '../i18n'
import { GradientEditor } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function GradientEditorExample(settings: Settings<'GradientEditor'>) {
  const t = useT()
  return (
    <div style={{ width: 268, maxWidth: '100%' }}>
      <GradientEditor
        label={t('编辑渐变')}
        labels={{ stop: t('色标'), color: t('色标颜色'), add: t('添加色标'), remove: t('删除色标') }}
        {...settings}
      />
    </div>
  )
}
