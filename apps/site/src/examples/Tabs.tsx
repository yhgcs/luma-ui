import { useT } from '../i18n'
import { Tabs } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function TabsExample(settings: Settings<'Tabs'>) {
  const t = useT()
  return (
    <Tabs
      label={t('项目')}
      defaultValue={settings.defaultValue}
      items={[
        { label: t('概览'), value: 'overview', content: t('山野计划 · 秋季旅行') },
        { label: t('文件'), value: 'files', content: t('路线图.pdf · 出行清单.md') },
        {
          label: t('成员'),
          value: 'people',
          content: t('小林、阿远、乔安'),
          disabled: settings.disableLast,
        },
      ]}
    />
  )
}
