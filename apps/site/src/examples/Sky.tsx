import { useT } from '../i18n'
import { Sky } from 'luma-kit-react'
import type { Settings } from '../controls'
export default function SkyExample(settings: Settings<'Sky'>) {
  const t = useT()
  return (
    <div style={{ width: '100%', maxWidth: 430 }}>
      <Sky {...settings} label={t('群山与天空')} />
    </div>
  )
}
