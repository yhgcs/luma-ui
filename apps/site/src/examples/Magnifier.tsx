import { useT } from '../i18n'
import { Magnifier } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function MagnifierExample(settings: Settings<'Magnifier'>) {
  const t = useT()
  const art =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 166"><rect width="300" height="166" fill="#16333b"/><circle cx="112" cy="82" r="65" fill="#ffe9b4"/><path d="M0 98Q52 20 112 85T300 47V166H0" fill="#fa895c"/><path d="M0 135Q52 54 112 110T300 80V166H0" fill="#d1442b"/>' +
    Array.from(
      { length: 16 },
      (_, i) =>
        '<path d="M0 ' +
        (148 + i * 3) +
        'Q52 ' +
        (65 + i * 3) +
        ' 112 ' +
        (118 + i * 3) +
        'T300 ' +
        (91 + i * 3) +
        '" fill="none" stroke="#ffe7a2" stroke-width=".9"/>',
    ).join('') +
    '</svg>'
  const src = 'data:image/svg+xml,' + encodeURIComponent(art)
  return (
    <div style={{ maxWidth: '100%', width: 290 }}>
      <Magnifier {...settings} src={src} alt={t('落日波纹')} label={t('放大查看落日波纹')} />
    </div>
  )
}
