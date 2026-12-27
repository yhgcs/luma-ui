import { Select } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function SelectExample(settings: Settings<'Select'>) {
  return (
    <Select {...settings} defaultValue="zh">
      <option value="zh">简体中文</option>
      <option value="en">English</option>
      <option value="ja">日本語</option>
    </Select>
  )
}
