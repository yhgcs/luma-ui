import { useState } from 'react'
import { Textarea } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function TextareaExample(settings: Settings<'Textarea'>) {
  const [note, setNote] = useState('')
  return (
    <Textarea
      label="随手记"
      placeholder="写下今天的灵感…"
      value={note}
      onChange={(event) => setNote(event.target.value)}
      rows={settings.rows}
      maxLength={settings.limit}
      hint={note.length + ' / ' + settings.limit}
      disabled={settings.disabled}
    />
  )
}
