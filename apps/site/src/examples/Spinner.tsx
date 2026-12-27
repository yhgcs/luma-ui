import { Spinner } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function SpinnerExample(settings: Settings<'Spinner'>) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12, fontSize: 14 }}>
      <Spinner {...settings} />
      <span aria-hidden="true">{settings.label}</span>
    </span>
  )
}
