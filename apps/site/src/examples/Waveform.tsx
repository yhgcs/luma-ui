import { useState } from 'react'
import { Waveform } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function WaveformExample(settings: Settings<'Waveform'>) {
  const [position, seek] = useState<number>(settings.start)
  const samples = Array.from(
    { length: 68 },
    (_, i) => 0.12 + Math.abs(Math.sin(i * 0.72) * Math.cos(i * 0.17)) * 0.88,
  )
  return (
    <div style={{ width: 277, maxWidth: '100%', textAlign: 'center', fontSize: 13 }}>
      <Waveform
        label="片段进度"
        samples={samples}
        max={60}
        value={position}
        onValueChange={seek}
        formatValue={(n) => n + ' 秒'}
        color={settings.color}
        height={settings.height}
        disabled={settings.disabled}
      />
      <output>{position} / 60 秒</output>
    </div>
  )
}
