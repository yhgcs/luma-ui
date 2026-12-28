'use client'

import { useState } from 'react'
import { Compass, Planet, Starfield } from 'luma-kit-react'
import 'luma-kit-react/style.css'

export default function PlanetPanel({
  labels = { globe: 'Longitude', compass: 'Bearing' },
}: {
  labels?: { globe: string; compass: string }
}) {
  const [angle, turn] = useState(23)
  const linked = { value: angle, onValueChange: turn }
  return (
    <div
      data-luma-theme="dark"
      style={{
        position: 'relative',
        isolation: 'isolate',
        overflow: 'hidden',
        borderRadius: 22,
        padding: '12px 22px 24px',
        display: 'grid',
        gridTemplateColumns: 'minmax(0,1fr)',
        justifyItems: 'center',
        background: 'radial-gradient(ellipse at 30% 23%, #412939, #080e20 75%)',
      }}
    >
      <div style={{ position: 'absolute', inset: 0, zIndex: -1 }}>
        <Starfield count={540} speed={0.5} interactive={false} />
      </div>
      <Planet label={labels.globe} size={370} {...linked} />
      <div style={{ width: 312, maxWidth: '100%' }}>
        <Compass label={labels.compass} {...linked} />
      </div>
    </div>
  )
}
