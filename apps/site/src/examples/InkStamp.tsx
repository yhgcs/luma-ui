import { useT } from '../i18n'
import { InkStamp } from 'luma-kit-react'
import type { Settings } from '../controls'
export default function InkStampExample(settings: Settings<'InkStamp'>) {
  const t = useT()
  return (
    <InkStamp label={t('确认签收')} {...settings}>
      ✷ {t('已签收')}
    </InkStamp>
  )
}
