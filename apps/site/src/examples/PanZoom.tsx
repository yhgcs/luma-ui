import { useT } from '../i18n'
import { PanZoom } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function PanZoomExample(settings: Settings<'PanZoom'>) {
  const t = useT()
  return (
    <div style={{ width: 300, maxWidth: '100%' }}>
      <PanZoom
        label={t('纹样画布')}
        {...settings}
        labels={{ zoomIn: t('放大画面'), zoomOut: t('缩小画面'), reset: t('复位画面') }}
      >
        <svg
          role="img"
          aria-label={t('六瓣花砖')}
          viewBox="0 0 300 168"
          style={{ width: '100%', background: '#e9e4d4' }}
        >
          {Array.from({ length: 15 }, (_, i) => (
            <g
              key={i}
              transform={'translate(' + (30 + (i % 5) * 60) + ' ' + (24 + Math.floor(i / 5) * 60) + ')'}
            >
              {Array.from({ length: 6 }, (_, j) => (
                <ellipse
                  key={j}
                  cy="14"
                  ry="14"
                  rx="6"
                  transform={'rotate(' + j * 60 + ')'}
                  fill={i % 2 ? '#237773' : '#19529e'}
                />
              ))}
              <circle r="5" fill="#f9b448" />
            </g>
          ))}
        </svg>
      </PanZoom>
    </div>
  )
}
