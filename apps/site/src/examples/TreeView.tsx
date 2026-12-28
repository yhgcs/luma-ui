import { useT } from '../i18n'
import { TreeView } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function TreeViewExample(settings: Settings<'TreeView'>) {
  const t = useT()
  return (
    <div style={{ width: 240, maxWidth: '100%' }}>
      <TreeView
        label={t('项目文件')}
        defaultExpanded={settings.open ? ['app'] : []}
        defaultValue="home"
        items={[
          {
            id: 'app',
            label: t('项目文件'),
            children: [
              { id: 'home', label: 'Home.tsx' },
              {
                id: 'group',
                label: settings.subgroup ? t('主题文件') : 'theme.css',
                children: settings.subgroup
                  ? [
                      { id: 'day', label: 'day.css' },
                      { id: 'night', label: 'night.css' },
                    ]
                  : undefined,
              },
            ],
          },
          { id: 'readme', label: 'README.md' },
        ]}
      />
    </div>
  )
}
