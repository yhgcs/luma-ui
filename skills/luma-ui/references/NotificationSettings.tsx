'use client'

import { useRef, useState } from 'react'
import { Button, Card, Dialog, Slider, Switch, Toast } from 'luma-kit-react'
import 'luma-kit-react/style.css'

export type Preferences = { enabled: boolean; volume: number }

interface Props {
  en?: boolean
  initial: Preferences
  onSave: (next: Preferences) => Promise<void>
}

export function NotificationSettings({ initial, onSave, en = false }: Props) {
  const [draft, setDraft] = useState(initial)
  const [confirming, confirm] = useState(false)
  const [pending, setPending] = useState(false)
  const [saved, setSaved] = useState(false)
  const [failed, setFailed] = useState(false)
  const saving = useRef(false)

  function changeDialog(open: boolean) {
    if (saving.current) return
    setFailed(false)
    confirm(open)
  }

  async function save() {
    if (saving.current) return
    saving.current = true
    setPending(true)
    setFailed(false)
    try {
      await onSave(draft)
      confirm(false)
      setSaved(true)
    } catch {
      setFailed(true)
    } finally {
      saving.current = false
      setPending(false)
    }
  }

  return (
    <Card
      aria-label={en ? 'Notifications' : '通知设置'}
      role="group"
      style={{ display: 'grid', gap: 16, maxWidth: 400 }}
    >
      <Switch
        label={en ? 'Allow alerts' : '允许提醒'}
        checked={draft.enabled}
        onCheckedChange={(enabled) => setDraft({ ...draft, enabled })}
      />
      <span>
        {en ? 'Volume' : '提醒音量'} {draft.enabled ? draft.volume + '%' : en ? 'Muted' : '静音'}
      </span>
      <Slider
        aria-label={en ? 'Volume' : '提醒音量'}
        value={draft.volume}
        disabled={!draft.enabled}
        onValueChange={(volume) => setDraft({ ...draft, volume })}
      />
      <Button onClick={() => changeDialog(true)}>{en ? 'Save settings' : '保存设置'}</Button>
      <Dialog
        open={confirming}
        onOpenChange={changeDialog}
        title={en ? 'Save these settings?' : '确认保存设置？'}
        closeLabel={en ? 'Close' : '关闭'}
        footer={
          <>
            <Button variant="secondary" disabled={pending} onClick={() => changeDialog(false)}>
              {en ? 'Cancel' : '取消'}
            </Button>
            <Button loading={pending} onClick={save}>
              {en ? 'Save' : '确认保存'}
            </Button>
          </>
        }
      >
        {failed && <p role="alert">{en ? 'Could not save. Try again.' : '保存失败，请重试。'}</p>}
        {pending && <p role="status">{en ? 'Saving' : '正在保存'}</p>}
      </Dialog>
      <Toast closeLabel={en ? 'Dismiss' : '关闭提示'} open={saved} onOpenChange={setSaved} tone="success">
        {en ? 'Settings saved' : '设置已保存'}
      </Toast>
    </Card>
  )
}
