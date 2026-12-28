import { useT } from '../i18n'
import { TransformBox } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function TransformBoxExample(settings: Settings<'TransformBox'>) {
  const t = useT()
  return (
    <div
      style={{
        width: 278,
        height: 166,
        maxWidth: '100%',
        overflow: 'hidden',
        borderRadius: 15,
        background: 'radial-gradient(#6358bd33 1px, transparent 1.2px) center / 12px 12px, #eeeefd',
      }}
    >
      <TransformBox
        label={t('变换贴纸')}
        labels={{ scale: t('缩放'), rotate: t('旋转') }}
        defaultValue={{ x: 50, y: 50, scale: 1, rotate: settings.start }}
        disabled={settings.disabled}
        handles={settings.handles}
      >
        <div
          style={{
            padding: '10px 18px',
            fontSize: 26,
            background: '#493bd2',
            color: '#fff',
            borderRadius: 40,
            fontWeight: 800,
            letterSpacing: '-.05em',
          }}
        >
          Forma
        </div>
      </TransformBox>
    </div>
  )
}
