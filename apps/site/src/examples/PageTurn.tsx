import { useT } from '../i18n'
import { PageTurn } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function PageTurnExample(settings: Settings<'PageTurn'>) {
  const t = useT()
  const pages = [
    [t('日出'), '#ef682e', '#ffe4ca'],
    [t('正午'), '#00809e', '#cef6fa'],
    [t('薄暮'), '#37387c', '#eadcfc'],
  ]
  return (
    <div style={{ width: 222, maxWidth: '100%' }}>
      <PageTurn
        {...settings}
        label={t('纸上时光')}
        labels={{ previous: t('上一页'), next: t('下一页') }}
        items={pages.map(([name, color, bg], i) => ({
          id: String(i),
          label: name,
          content: (
            <div
              style={{
                background: bg,
                color,
                padding: 16,
                font: 'italic 23px Georgia',
                boxShadow: 'inset 6px 0 12px #33211119',
              }}
            >
              <svg viewBox="0 0 200 85" aria-hidden="true" style={{ display: 'block', width: '100%' }}>
                <circle cx="100" cy={[58, 36, 54][i]} r="33" fill={color} />
                {Array.from({ length: 7 }, (_, k) => (
                  <path
                    key={k}
                    d={
                      'M0 ' +
                      (48 + k * 5) +
                      ' Q55 ' +
                      (74 - i * 8 + k * 6) +
                      ' 110 ' +
                      (55 + k * 5) +
                      'T200 ' +
                      (53 + k * 4)
                    }
                    stroke={color}
                    fill={bg}
                    strokeWidth="1.6"
                  />
                ))}
              </svg>
              <span style={{ color: '#142545' }}>
                0{i + 1} · {name}
              </span>
            </div>
          ),
        }))}
      />
    </div>
  )
}
