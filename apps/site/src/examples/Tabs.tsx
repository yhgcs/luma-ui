import { Tabs } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function TabsExample(settings: Settings<'Tabs'>) {
  return (
    <Tabs
      label="项目"
      defaultValue={settings.defaultValue}
      items={[
        { label: '概览', value: 'overview', content: '山野计划 · 秋季旅行' },
        { label: '文件', value: 'files', content: '路线图.pdf · 出行清单.md' },
        { label: '成员', value: 'people', content: '小林、阿远、乔安', disabled: settings.disableLast },
      ]}
    />
  )
}
