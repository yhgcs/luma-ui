import { useState } from 'react'
import { useT } from '../i18n'
import { LogStream } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function LogStreamExample(settings: Settings<'LogStream'>) {
  const t = useT()
  const [rows, set] = useState(3)
  const messages = [t('读取草稿'), t('缺少封面'), t('已保存草稿')]
  return (
    <div style={{ width: 300, maxWidth: '100%' }}>
      <LogStream
        label={t('处理记录')}
        {...settings}
        entries={Array.from({ length: Math.min(30, rows) }, (_, i) => {
          const n = rows - Math.min(rows, 30) + i
          return {
            id: String(n),
            time: String(n + 1).padStart(2, '0'),
            level: (['info', 'warning', 'success'] as const)[n % 3],
            message: messages[n % 3],
          }
        })}
        labels={{
          pause: t('暂停跟随'),
          resume: t('跟随最新'),
          info: t('信息'),
          success: t('完成'),
          warning: t('警告'),
          error: t('错误'),
        }}
      />
      <button
        type="button"
        style={{ marginTop: 7, fontSize: 13, color: 'var(--lu-accent-ink)' }}
        onClick={() => set((n) => n + 1)}
      >
        + {t('追加一行')}
      </button>
    </div>
  )
}
