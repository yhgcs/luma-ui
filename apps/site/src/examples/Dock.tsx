import { useState } from 'react'
import { Dock } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function DockExample(settings: Settings<'Dock'>) {
  const entries = [
    ['home', '首页', '#3175d4', 'M3 10 12 3l9 7v10h-6v-6H9v6H3Z'],
    ['photo', '相册', '#d6567b', 'M3 4h18v16H3ZM3 16l5-5 4 4 4-4 5 5M15 8h.5'],
    [
      'music',
      '音乐',
      '#8752ca',
      'M9 17V6l11-2v11m-11 2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm11-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    ],
    ['mail', '邮件', '#008677', 'M3 5h18v14H3ZM3 6l9 7 9-7'],
  ]
  const [page, setPage] = useState<string>(settings.defaultValue)
  const items = entries.map(([value, label, color, path]) => ({
    value,
    label,
    icon: (
      <span
        style={{
          display: 'grid',
          placeItems: 'center',
          width: '100%',
          height: '100%',
          color: 'white',
          background: color,
          borderRadius: '28%',
        }}
      >
        <svg
          aria-hidden="true"
          width="56%"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path d={path} />
        </svg>
      </span>
    ),
  }))
  return (
    <div style={{ display: 'grid', gap: 32, maxWidth: '100%', justifyItems: 'center', fontSize: 14 }}>
      <span>{items.find((item) => item.value === page)?.label}</span>
      <Dock
        label="工作区"
        items={items}
        value={page}
        onValueChange={setPage}
        magnification={settings.zoom / 100}
      />
    </div>
  )
}
