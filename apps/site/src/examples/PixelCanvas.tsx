import { useT } from '../i18n'
import { PixelCanvas } from 'luma-kit-react'
import type { Settings } from '../controls'
export default function PixelCanvasExample(settings: Settings<'PixelCanvas'>) {
  const t = useT()
  const heart = [
    '..........',
    '..##..##..',
    '.########.',
    '.########.',
    '.########.',
    '..######..',
    '...####...',
    '....##....',
    '..........',
    '..........',
  ]
  return (
    <div style={{ width: 158, maxWidth: '100%' }}>
      <PixelCanvas
        key={settings.color}
        label={t('绘制爱心')}
        columns={10}
        {...settings}
        defaultValue={Array.from(heart.join(''), (c) => (c === '#' ? settings.color : ''))}
      />
    </div>
  )
}
