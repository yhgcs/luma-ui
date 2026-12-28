import { useT } from '../i18n'
import { CardFan } from 'luma-kit-react'
import type { Settings } from '../controls'
export default function CardFanExample(settings: Settings<'CardFan'>) {
  const t = useT()
  const prints = [
    ['SOL', '#f3b846', '#a3451c'],
    ['MARE', '#386fd0', '#8df2de'],
    ['NORD', '#ef959e', '#98304a'],
  ]
  return (
    <CardFan
      label={t('海报系列')}
      defaultValue="MARE"
      {...settings}
      items={prints.map(([name, paper, ink]) => ({
        label: name,
        value: name,
        content: (
          <svg viewBox="0 0 100 120" width="100%" height="100%" style={{ background: paper }} fill={ink}>
            <circle cx="50" cy="52" r="34" />
            {Array.from({ length: 9 }, (_, i) => (
              <path
                key={i}
                d={'M0 ' + (52 + i * 4) + 'h100'}
                stroke={paper}
                strokeWidth={0.6 + i * 0.28}
              />
            ))}
            <text
              x="50"
              y="108"
              fontSize="11"
              textAnchor="middle"
              fontWeight="700"
              letterSpacing="2"
              fill={name === 'MARE' ? 'white' : '#301828'}
            >
              {name}
            </text>
          </svg>
        ),
      }))}
    />
  )
}
