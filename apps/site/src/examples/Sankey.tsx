import { useState } from 'react'
import { useT } from '../i18n'
import { Sankey } from 'luma-kit-react'
import type { Settings } from '../controls'
export default function SankeyExample(settings: Settings<'Sankey'>) {
  const t = useT()
  const [id, set] = useState('a')
  const links = [
    { id: 'a', source: t('太阳能'), target: t('照明'), value: 14 },
    { id: 'b', source: t('太阳能'), target: t('温控'), value: 8 },
    { id: 'c', source: t('电网'), target: t('温控'), value: 18 },
    { id: 'd', source: t('电网'), target: t('储能'), value: 11 },
  ]
  const link = links.find((d) => d.id === id)!
  return (
    <div
      style={{
        display: 'grid',
        width: '100%',
        maxWidth: 360,
        gap: 10,
        textAlign: 'center',
        fontSize: 12,
      }}
    >
      <Sankey label={t('能量分配')} {...settings} links={links} value={id} onValueChange={set} />
      <output>
        {link.source} → {link.target} · {link.value} kWh
      </output>
    </div>
  )
}
