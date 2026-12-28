import { useState } from 'react'
import { useT } from '../i18n'
import { SwipeActions, Button } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function SwipeActionsExample(settings: Settings<'SwipeActions'>) {
  const t = useT()
  const [action, setAction] = useState('')
  return (
    <div style={{ width: 267, maxWidth: '100%' }}>
      {action ? (
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', justifyContent: 'center' }}>
          {action === 'archive' ? t('已归档') : t('已删除')}
          <Button variant="secondary" size="sm" onClick={() => setAction('')}>
            {t('撤销')}
          </Button>
        </div>
      ) : (
        <SwipeActions
          label={t('邮件操作')}
          defaultOpen={settings.defaultActive}
          onAction={setAction}
          actions={[
            { id: 'archive', label: t('归档') },
            { id: 'delete', label: t('删除'), danger: true },
          ].slice(0, settings.more ? 2 : 1)}
        >
          <div style={{ padding: 6 }}>
            <b>Studio Forma</b>
            <div style={{ marginTop: 3, fontSize: 12, color: 'var(--lu-muted)' }}>
              {t('周末设计简报')}
            </div>
          </div>
        </SwipeActions>
      )}
    </div>
  )
}
