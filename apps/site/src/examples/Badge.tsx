import { Badge } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function BadgeExample(settings: Settings<'Badge'>) {
  return (
    <Badge tone={settings.tone} dot={settings.dot}>
      {settings.message}
    </Badge>
  )
}
