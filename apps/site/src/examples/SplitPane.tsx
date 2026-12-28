import { useT } from '../i18n'
import { SplitPane } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function SplitPaneExample(settings: Settings<'SplitPane'>) {
  const t = useT()
  const pane = (title: string, color: string) => (
    <div
      style={{
        minHeight: '100%',
        display: 'grid',
        placeItems: 'center',
        borderRadius: 12,
        background: color,
        color: '#142944',
        fontSize: 15,
        fontWeight: 600,
      }}
    >
      {title}
    </div>
  )
  return (
    <div style={{ width: 290, maxWidth: '100%', height: 143 }}>
      <SplitPane
        label={t('分栏比例')}
        {...settings}
        first={pane(t('大纲'), '#cee6fe')}
        second={pane(t('正文'), '#dfeddc')}
      />
    </div>
  )
}
