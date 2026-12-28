import { useState } from 'react'
import { useT } from '../i18n'
import { SlideConfirm, Button } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function SlideConfirmExample(settings: Settings<'SlideConfirm'>) {
  const t = useT()
  const [done, confirm] = useState(false)
  return (
    <div style={{ width: 268, maxWidth: '100%', display: 'grid', justifyItems: 'center', gap: 12 }}>
      <SlideConfirm
        label={settings.label}
        disabled={settings.disabled}
        confirmed={done}
        onConfirmedChange={confirm}
        confirmLabel={t('再次点按确认')}
        successLabel={t('已提交')}
      />
      <Button variant="ghost" size="sm" onClick={() => confirm(false)} disabled={!done}>
        {t('重新体验')}
      </Button>
    </div>
  )
}
