import { useT } from '../i18n'
import { Select } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function SelectExample(settings: Settings<'Select'>) {
  const t = useT()
  return (
    <Select {...settings} defaultValue="zh">
      <option value="zh">{t('简体中文')}</option>
      <option value="en">English</option>
      <option value="ja">{t('日本語')}</option>
    </Select>
  )
}
