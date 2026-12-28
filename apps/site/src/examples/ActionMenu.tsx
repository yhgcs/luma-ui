import { useT } from '../i18n'
import { useState } from 'react'
import { ActionMenu } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function ActionMenuExample(settings: Settings<'ActionMenu'>) {
  const t = useT()
  const [value, setValue] = useState('edited')
  const items = [
    { value: 'edited', label: t('最近编辑') },
    { value: 'created', label: t('创建时间') },
    { value: 'name', label: t('文件名称') },
    { value: 'opens', label: t('打开次数'), disabled: true },
  ]
  const order = items.find((item) => item.value === value)!.label
  return (
    <ActionMenu
      label={order + t(' · 选择排序方式')}
      trigger={
        <span>
          {order}
          <span aria-hidden="true">　⌄</span>
        </span>
      }
      items={items}
      onSelect={setValue}
      {...settings}
    />
  )
}
