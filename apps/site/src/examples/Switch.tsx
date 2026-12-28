import { useT } from '../i18n'
import { Switch } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function SwitchExample(settings: Settings<'Switch'>) {
  const t = useT()
  return <Switch {...settings} label={t('接收通知')} />
}
