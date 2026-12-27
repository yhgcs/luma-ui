import { Switch } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function SwitchExample(settings: Settings<'Switch'>) {
  return <Switch {...settings} label="接收通知" />
}
