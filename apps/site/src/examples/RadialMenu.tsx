import { useState } from 'react'
import { useT } from '../i18n'
import { RadialMenu } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function RadialMenuExample(settings: Settings<'RadialMenu'>) {
  const t = useT()
  const [active, set] = useState(0)
  const names = [t('画笔'), t('选区'), t('文字工具'), t('形状'), t('标注'), t('橡皮')]
  return (
    <div style={{ display: 'grid', gap: 12, justifyItems: 'center' }}>
      <RadialMenu
        label={t('画布工具')}
        radius={settings.radius}
        trigger={['✎', '⌖', 'T', '◇', '↗', '⌫'][active]}
        items={names.map((label, i) => ({
          id: String(i),
          label,
          disabled: i === 5 && settings.disableLast,
          icon: <b style={{ fontSize: 18 }}>{['✎', '⌖', 'T', '◇', '↗', '⌫'][i]}</b>,
        }))}
        onSelect={(id) => set(Number(id))}
      />
      <small aria-live="polite">{names[active]}</small>
    </div>
  )
}
