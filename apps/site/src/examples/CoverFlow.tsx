import { useState } from 'react'
import { useT } from '../i18n'
import { CoverFlow } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function CoverFlowExample(settings: Settings<'CoverFlow'>) {
  const t = useT()
  const covers = [
    [t('回响'), '#306579', '#84ebff', '#042534'],
    [t('沙丘'), '#ff9972', '#ffea97', '#d0382f'],
    [t('轨道'), '#6355fa', '#faaff3', '#2c1aab'],
    [t('暮光'), '#3d537c', '#ffe0a0', '#da6186'],
    [t('森林'), '#389574', '#d4ee73', '#0a392d'],
  ]
  const [at, select] = useState<number>(settings.defaultIndex)
  return (
    <div style={{ width: 306, maxWidth: '100%', textAlign: 'center' }}>
      <CoverFlow
        label={t('封面设计')}
        size={settings.size}
        disabled={settings.disabled}
        index={at}
        onIndexChange={select}
        items={covers.map(([label, bg, top, bottom], i) => ({
          id: String(i),
          label: '0' + (i + 1) + ' ' + label,
          content: (
            <svg viewBox="0 0 120 120" width="100%" height="100%">
              <rect width="120" height="120" fill={bg} />
              <circle cx={i % 2 === 0 ? 69 : 50} cy="47" r="29" fill={top} />
              {Array.from({ length: 14 }, (_, k) => (
                <ellipse
                  key={k}
                  fill="none"
                  stroke={k % 2 === 0 ? bottom : top}
                  strokeWidth="2.5"
                  cx="63"
                  cy={114 - k * 3}
                  rx="100"
                  ry={21 + k}
                  transform={'rotate(' + (i * 13 - 29) + ' 63 90)'}
                />
              ))}
              <text x="9" y="17" fill="white" fontSize="10" fontWeight="800">
                0{i + 1}
              </text>
            </svg>
          ),
        }))}
      />
      <strong style={{ fontSize: 14 }}>{covers[at][0]}</strong>
    </div>
  )
}
