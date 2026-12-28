import { useState } from 'react'
import { useT } from '../i18n'
import { BezierEditor, type BezierCurve } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function BezierEditorExample(settings: Settings<'BezierEditor'>) {
  const t = useT()
  const [curve, set] = useState<BezierCurve>([0.22, settings.start / 100, 0.58, 0.24])
  return (
    <div style={{ width: 210, maxWidth: '100%', display: 'grid', gap: 12, textAlign: 'center' }}>
      <BezierEditor
        label={t('过渡速度')}
        value={curve}
        onValueChange={set}
        disabled={settings.disabled}
        progress={settings.progress / 100}
      />
      <span style={{ font: '500 12px ui-monospace, monospace' }}>
        {curve.map((v) => v.toFixed(2)).join(' · ')}
      </span>
    </div>
  )
}
