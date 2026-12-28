'use client'

import { useState } from 'react'
import { PowerButton, LevelFader, ColorWheel } from 'luma-kit-react'
import 'luma-kit-react/style.css'

export default function LightPanel({
  labels = { power: 'Power', hue: 'Hue', saturation: 'Saturation', color: 'Color', level: 'Intensity' },
}: {
  labels?: Record<'power' | 'hue' | 'saturation' | 'color' | 'level', string>
}) {
  const [on, switchPower] = useState(true)
  const [tone, setTone] = useState<[number, number]>([37, 88])
  const [level, setLevel] = useState(76)
  const color = `hsl(${tone[0]} ${tone[1]}% 64%)`
  return (
    <div
      data-luma-theme="dark"
      style={{
        background:
          'radial-gradient(ellipse at 50% 160%, hsl(' +
          tone[0] +
          ' ' +
          tone[1] +
          '% 54% / ' +
          (on ? level / 115 : 0) +
          '),transparent 75%), #1c1b22',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 30,
        padding: 24,
        borderRadius: 24,
      }}
    >
      <PowerButton
        label={labels.power}
        pressed={on}
        onPressedChange={switchPower}
        color={color}
        size={64}
      />
      <ColorWheel
        label={labels.color}
        labels={[labels.hue, labels.saturation]}
        size={136}
        disabled={!on}
        value={tone}
        onValueChange={setTone}
      />
      <LevelFader
        label={labels.level}
        height={112}
        color={color}
        disabled={!on}
        value={level}
        onValueChange={setLevel}
        formatValue={(n) => n + '%'}
      />
    </div>
  )
}
