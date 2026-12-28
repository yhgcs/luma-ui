import { useState } from 'react'
import { useT } from '../i18n'
import { CommandPalette, Button } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function CommandPaletteExample(settings: Settings<'CommandPalette'>) {
  const t = useT()
  const [open, toggle] = useState(false)
  const [active, select] = useState('all')
  const commands = [
    { id: 'all', label: t('查看全部任务') },
    { id: 'today', label: t('查看今日任务') },
    { id: 'done', label: t('查看已完成') },
  ]
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 14 }}>
      <Button variant="solid" pill onClick={() => toggle(true)}>
        {t('打开命令面板')}
      </Button>
      <small>{commands.find((item) => item.id === active)?.label}</small>
      <CommandPalette
        title={t('快速切换')}
        open={open}
        onOpenChange={toggle}
        commands={commands.map((c, i) => ({
          ...c,
          hint: settings.shortcuts ? '0' + (i + 1) : undefined,
        }))}
        onSelect={select}
        placeholder={settings.placeholder}
        closeLabel={t('关闭')}
        empty={t('没有匹配的命令')}
      />
    </div>
  )
}
