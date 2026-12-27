import { Accordion } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function AccordionExample(settings: Settings<'Accordion'>) {
  return (
    <Accordion
      multiple={settings.multiple}
      defaultValue={settings.expand ? ['format'] : []}
      items={[
        { title: '支持哪些格式？', value: 'format', content: '可以导出 PNG 或 SVG。' },
        { title: '如何分享？', value: 'share', content: '导出后，将文件发给协作者。' },
      ]}
    />
  )
}
