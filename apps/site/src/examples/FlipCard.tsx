import { useT } from '../i18n'
import { type CSSProperties } from 'react'
import { FlipCard } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function FlipCardExample(settings: Settings<'FlipCard'>) {
  const t = useT()
  const face: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    padding: 19,
    width: 245,
    maxWidth: '100%',
    height: 144,
    boxSizing: 'border-box',
    borderRadius: 'inherit',
    fontSize: 12,
    letterSpacing: 1,
  }
  return (
    <FlipCard
      {...settings}
      label={t('翻转登机牌')}
      front={
        <span style={{ ...face, background: 'linear-gradient(125deg,#254d43,#18372c)', color: '#fff' }}>
          <span>BOARDING PASS</span>
          <strong style={{ fontSize: 26, letterSpacing: 0 }}>HKG　→　NRT</strong>
          <span>{t('GATE 12 · 点击翻面')}</span>
        </span>
      }
      back={
        <span style={{ ...face, background: '#d9f6ca', color: '#17382f' }}>
          <span>{t('登机时间 09:45')}</span>
          <b style={{ fontSize: 24 }}>SEAT　21 A</b>
          <span
            aria-hidden="true"
            style={{
              height: 27,
              background:
                'repeating-linear-gradient(90deg,currentColor 0 2px,transparent 2px 4px,currentColor 4px 8px,transparent 8px 10px,currentColor 10px 11px,transparent 11px 14px)',
            }}
          />
        </span>
      }
    />
  )
}
