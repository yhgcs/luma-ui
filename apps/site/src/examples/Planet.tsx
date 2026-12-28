import { useState } from 'react'
import { useT } from '../i18n'
import { Planet } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function PlanetExample(settings: Settings<'Planet'>) {
  const t = useT()
  const [angle, set] = useState<number>(settings.defaultValue)
  return (
    <div
      style={{
        background: 'radial-gradient(ellipse at 30% 15%,#252347,#070c1a)',
        borderRadius: 20,
        width: 296,
        maxWidth: '100%',
        display: 'grid',
        placeItems: 'center',
        height: 164,
        position: 'relative',
      }}
    >
      <Planet
        label={t('星球经度')}
        size={settings.rings ? 242 : 168}
        value={angle}
        onValueChange={set}
        surface={settings.surface}
        rings={settings.rings}
        disabled={settings.disabled}
      />
      <output
        style={{ position: 'absolute', left: 14, bottom: 10, font: '12px monospace', color: '#e3deff' }}
      >
        {angle}°
      </output>
    </div>
  )
}
