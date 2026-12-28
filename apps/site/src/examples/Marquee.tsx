import { useT } from '../i18n'
import { Marquee } from 'luma-kit-react'
import type { Settings } from '../controls'
export default function MarqueeExample(settings: Settings<'Marquee'>) {
  const t = useT()
  return (
    <Marquee label={t('暂停放映预告')} {...settings}>
      {['KINO', 'SOL', 'FRAME'].map((s, i) => (
        <strong
          key={s}
          style={{
            font: '900 24px/2.4 system-ui',
            letterSpacing: '-.04em',
            color: i === 1 ? '#d54833' : 'inherit',
          }}
        >
          ✺ {s}
        </strong>
      ))}
    </Marquee>
  )
}
