import { Card } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function CardExample(settings: Settings<'Card'>) {
  return (
    <Card variant={settings.variant} style={{ width: 222, maxWidth: '100%', padding: 20 }}>
      <strong style={{ fontSize: 17 }}>{settings.title}</strong>
      <div style={{ marginTop: 6 }}>清晨的光，落在山脊。</div>
    </Card>
  )
}
