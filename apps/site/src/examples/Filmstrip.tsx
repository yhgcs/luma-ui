import { useState } from 'react'
import { useT } from '../i18n'
import { Filmstrip } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function FilmstripExample(settings: Settings<'Filmstrip'>) {
  const t = useT()
  const [i, set] = useState<number>(settings.defaultIndex)
  const colors = ['#965746', '#8245af', '#175ddb', '#188277', '#497123', '#efb52c', '#e65042', '#a41f64']
  return (
    <div style={{ width: 288, maxWidth: '100%', textAlign: 'center' }}>
      <output
        style={{
          display: 'block',
          color: 'white',
          background: colors[i],
          borderRadius: 12,
          padding: 22,
          font: 'italic 22px Georgia',
          transition: 'background .3s',
          textShadow: '0 1px 6px #111a',
        }}
      >
        Nº 0{i + 1}
      </output>
      <Filmstrip
        label={t('色彩样片')}
        index={i}
        onIndexChange={set}
        size={settings.size}
        items={colors.map((color, k) => ({
          id: color,
          label: t('色卡') + ' ' + (k + 1),
          content: (
            <span
              style={{
                width: '100%',
                height: '100%',
                background:
                  'radial-gradient(circle at ' +
                  (24 + 6 * k) +
                  '% 45%,#fffc 18%,transparent 19%),linear-gradient(-38deg,' +
                  color +
                  ' 47%,#fff7 48%),' +
                  color,
              }}
            />
          ),
        }))}
      />
    </div>
  )
}
