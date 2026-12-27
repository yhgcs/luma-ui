import { Calendar } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function CalendarExample(settings: Settings<'Calendar'>) {
  return <Calendar locale={settings.locale} weekStartsOn={settings.sunday ? 0 : 1} />
}
