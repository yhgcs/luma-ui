import { useState } from 'react'
import { useT } from '../i18n'
import { ReorderList } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function ReorderListExample(settings: Settings<'ReorderList'>) {
  const t = useT()
  const [order, sort] = useState(['a', 'b', 'c'])
  const names: Record<string, string> = { a: t('挑选照片'), b: t('调整构图'), c: t('导出海报') }
  return (
    <div style={{ width: 264, maxWidth: '100%' }}>
      <ReorderList
        label={t('制作步骤')}
        labels={{ move: t('移动'), up: t('上移'), down: t('下移') }}
        onOrderChange={sort}
        disabled={settings.disabled}
        items={order.map((id, i) => ({
          id,
          label: names[id],
          content: (
            <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
              {settings.numbered && (
                <b style={{ color: 'var(--lu-muted)', fontFamily: 'monospace' }}>0{i + 1}</b>
              )}
              {names[id]}
            </span>
          ),
        }))}
      />
    </div>
  )
}
