'use client'

import { useRef, useState } from 'react'
import { Button, Card, Dialog, Slider, Switch, Toast } from 'luma-kit-react'
import 'luma-kit-react/style.css'

export type Preferences = { enabled: boolean; volume: number }

interface Props {
  initial: Preferences
  onSave: (next: Preferences) => Promise<void>
}

export function NotificationSettings({ initial, onSave }: Props) {
  const [draft, setDraft] = useState(initial)
  const [confirming, confirm] = useState(false)
  const [pending, setPending] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const saving = useRef(false)

  function changeDialog(open: boolean) {
    if (saving.current) return
    setError('')
    confirm(open)
  }

  async function save() {
    if (saving.current) return
    saving.current = true
    setPending(true)
    setError('')
    try {
      await onSave(draft)
      confirm(false)
      setSaved(true)
    } catch {
      setError('保存失败，请重试。')
    } finally {
      saving.current = false
      setPending(false)
    }
  }

  return (
    <Card aria-label="通知设置" role="group" style={{ display: 'grid', gap: 16, maxWidth: 400 }}>
      <Switch
        label="允许提醒"
        checked={draft.enabled}
        onCheckedChange={(enabled) => setDraft({ ...draft, enabled })}
      />
      <span>提醒音量 {draft.enabled ? draft.volume + '%' : '静音'}</span>
      <Slider
        aria-label="提醒音量"
        value={draft.volume}
        disabled={!draft.enabled}
        onValueChange={(volume) => setDraft({ ...draft, volume })}
      />
      <Button onClick={() => changeDialog(true)}>保存设置</Button>
      <Dialog
        open={confirming}
        onOpenChange={changeDialog}
        title="确认保存设置？"
        footer={
          <>
            <Button variant="secondary" disabled={pending} onClick={() => changeDialog(false)}>
              取消
            </Button>
            <Button loading={pending} onClick={save}>
              确认保存
            </Button>
          </>
        }
      >
        {error && <p role="alert">{error}</p>}
        {pending && <p role="status">正在保存</p>}
      </Dialog>
      <Toast open={saved} onOpenChange={setSaved} tone="success">
        设置已保存
      </Toast>
    </Card>
  )
}
