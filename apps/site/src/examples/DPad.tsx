import { useState } from 'react'
import { useT } from '../i18n'
import { DPad } from 'luma-kit-react'
import type { Settings } from '../controls'
export default function DPadExample(settings: Settings<'DPad'>) {
  const t = useT()
  const [[x, y], move] = useState([2, 2])
  return (
    <div style={{ display: 'flex', gap: 18, width: '100%', maxWidth: 251, alignItems: 'center' }}>
      <div
        aria-hidden="true"
        style={{
          position: 'relative',
          width: '46%',
          aspectRatio: '1',
          borderRadius: 14,
          background: 'radial-gradient(circle,#9291bf 10%,transparent 13%) center/20% 20%,#dfdefa',
        }}
      >
        <span
          style={{
            position: 'absolute',
            background: '#564be9',
            inset: '2% auto auto 2%',
            width: '16%',
            height: '16%',
            borderRadius: 5,
            transform: 'translate(' + 125 * x + '%,' + 125 * y + '%)',
          }}
        />
      </div>
      <DPad
        label={t('移动方块')}
        labels={{ up: t('上'), down: t('下'), left: t('左'), right: t('右') }}
        {...settings}
        onPress={(d) =>
          move(([a, b]) => [
            (a + (d === 'left' ? 4 : d === 'right' ? 1 : 0)) % 5,
            (b + (d === 'up' ? 4 : d === 'down' ? 1 : 0)) % 5,
          ])
        }
      />
    </div>
  )
}
