'use client'

import { useState } from 'react'
import { Sky, SunPath, Switch } from 'luma-kit-react'
import 'luma-kit-react/style.css'

export default function DaylightPanel({
  labels = { time: 'Hour of day', rain: 'Showers' },
}: {
  labels?: { time: string; rain: string }
}) {
  const [hour, setHour] = useState(17)
  const [rain, setRain] = useState(false)
  const digits = (n: number) => String(n).padStart(2, '0')
  const time = digits(Math.floor(hour)) + ':' + digits((hour % 1) * 60)
  return (
    <div style={{ display: 'grid', gap: 16, width: '100%', maxWidth: 640 }}>
      <Sky hour={hour} weather={rain ? 'rain' : 'clear'} />
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-around',
          flexWrap: 'wrap',
          gap: 18,
        }}
      >
        <SunPath label={labels.time} value={hour} onValueChange={setHour} />
        <div style={{ display: 'grid', gap: 12 }}>
          <output style={{ fontSize: 32, fontVariantNumeric: 'tabular-nums' }}>{time}</output>
          <Switch label={labels.rain} checked={rain} onCheckedChange={setRain} />
        </div>
      </div>
    </div>
  )
}
