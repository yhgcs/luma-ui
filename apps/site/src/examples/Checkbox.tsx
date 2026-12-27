import { Checkbox } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function CheckboxExample(settings: Settings<'Checkbox'>) {
  return <Checkbox {...settings} name="local" />
}
