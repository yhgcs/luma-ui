import { useT } from '../i18n'
import { CardStack } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function CardStackExample(settings: Settings<'CardStack'>) {
  const t = useT()
  const scenes = [
    [t('沙丘'), 'DUNES', '#fbcb94', '#d3783e', '#6c3223'],
    [t('深海'), 'OCEAN', '#9de6fb', '#24749c', '#123750'],
    [t('松林'), 'FOREST', '#e2ebb8', '#749865', '#194b3a'],
  ]
  return (
    <div style={{ width: 232, maxWidth: '100%' }}>
      <CardStack
        labels={{ previous: t('上一张'), next: t('下一张') }}
        label={t('自然风光')}
        defaultIndex={settings.defaultIndex}
        items={scenes.map(([name, region, sky, hill, land]) => ({
          id: region,
          content: (
            <div
              style={{
                borderRadius: 17,
                overflow: 'hidden',
                position: 'relative',
                background: sky,
                color: land,
              }}
            >
              <svg aria-hidden="true" viewBox="0 0 240 127" style={{ display: 'block', width: '100%' }}>
                <circle cx="177" cy="46" r="25" fill="#fffadd" />
                <path d="M0 86Q55 104 122 67T240 52V127H0" fill={hill} />
                <path d="M0 67C84 65 118 144 240 78V127H0" fill={land} />
              </svg>
              <b style={{ position: 'absolute', top: 18, left: 18, fontSize: 19 }}>
                {settings.english ? region : name}
              </b>
            </div>
          ),
        }))}
      />
    </div>
  )
}
