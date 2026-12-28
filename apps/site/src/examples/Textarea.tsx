import { useT } from '../i18n'
import { useState } from 'react'
import { Textarea } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function TextareaExample(settings: Settings<'Textarea'>) {
  const t = useT()
  const [note, setNote] = useState('')
  return (
    <Textarea
      label={t('随手记')}
      placeholder={t('写下今天的灵感…')}
      value={note}
      onChange={(event) => setNote(event.target.value)}
      rows={settings.rows}
      maxLength={settings.limit}
      hint={note.length + ' / ' + settings.limit}
      disabled={settings.disabled}
    />
  )
}
