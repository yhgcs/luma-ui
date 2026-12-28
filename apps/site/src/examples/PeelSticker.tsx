import { useT } from '../i18n'
import { PeelSticker } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function PeelStickerExample(settings: Settings<'PeelSticker'>) {
  const t = useT()
  return (
    <PeelSticker
      {...settings}
      label={t('翻看礼物')}
      reveal={<strong style={{ fontSize: 26 }}>+ 100</strong>}
    >
      <b style={{ display: 'grid', justifyItems: 'center', transform: 'rotate(-12deg)' }}>
        <span style={{ fontSize: 38 }}>✳</span>
        {t('揭开看看')}
      </b>
    </PeelSticker>
  )
}
