import { useState } from 'react'
import { Button, RollingNumber } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function RollingNumberExample(settings: Settings<'RollingNumber'>) {
  const [total, setTotal] = useState<number>(settings.start)
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 18, maxWidth: '100%' }}>
      <strong style={{ fontSize: 34 }}>
        <RollingNumber
          value={total}
          duration={settings.duration}
          decimals={Number(settings.decimals)}
          group={settings.group}
        />
      </strong>
      <div style={{ display: 'flex', gap: 8 }}>
        <Button size="sm" variant="secondary" onClick={() => setTotal(total - 128)}>
          −128
        </Button>
        <Button size="sm" variant="solid" onClick={() => setTotal(total + 128)}>
          +128
        </Button>
      </div>
    </div>
  )
}
