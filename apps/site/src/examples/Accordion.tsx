import { useT } from '../i18n'
import { Accordion } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function AccordionExample(settings: Settings<'Accordion'>) {
  const t = useT()
  return (
    <Accordion
      multiple={settings.multiple}
      defaultValue={settings.expand ? ['format'] : []}
      items={[
        { title: t('支持哪些格式？'), value: 'format', content: t('可以导出 PNG 或 SVG。') },
        { title: t('如何分享？'), value: 'share', content: t('导出后，将文件发给协作者。') },
      ]}
    />
  )
}
