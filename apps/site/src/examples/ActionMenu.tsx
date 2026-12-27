import { useState } from 'react'
import { ActionMenu } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function ActionMenuExample(settings: Settings<'ActionMenu'>) {
  const [order, setOrder] = useState('最近编辑')
  const items = ['最近编辑', '创建时间', '文件名称', '打开次数'].map((label) => ({
    value: label,
    label,
    disabled: label === '打开次数',
  }))
  return (
    <ActionMenu
      label={order + ' · 选择排序方式'}
      trigger={
        <span>
          {order}
          <span aria-hidden="true">　⌄</span>
        </span>
      }
      items={items}
      onSelect={setOrder}
      {...settings}
    />
  )
}
