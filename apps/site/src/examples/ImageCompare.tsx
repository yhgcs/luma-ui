import { useT } from '../i18n'
import { ImageCompare } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function ImageCompareExample(settings: Settings<'ImageCompare'>) {
  const t = useT()
  function landscape(night: boolean) {
    return (
      <svg
        viewBox="0 0 330 188"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <rect width="330" height="188" fill={night ? '#23385f' : '#f7c28a'} />
        <circle cx="223" cy="67" r="30" fill={night ? '#e4edfa' : '#fffad0'} />
        {night &&
          Array.from({ length: 28 }, (_, i) => (
            <circle key={i} cx={(i * 131) % 330} cy={(i * i * 83) % 86} r=".9" fill="white" />
          ))}
        <path
          d="M0 96 80 50 141 88 180 65 237 97 300 72 330 91 V188H0"
          fill={night ? '#43628e' : '#e49563'}
        />
        <path d="M0 115 64 98 152 123 279 92 330 98 V188H0" fill={night ? '#254875' : '#c65e46'} />
        <path d="M0 118 120 137 266 121 330 123 V188H0" fill={night ? '#14253e' : '#592d46'} />
        <path
          d="M134 188 C257 163 73 150 196 129 C105 148 281 161 212 188"
          fill={night ? '#909fc3' : '#ffceb2'}
        />
      </svg>
    )
  }
  return (
    <div style={{ width: 316, maxWidth: '100%' }}>
      <ImageCompare
        label={t('昼夜对比')}
        labels={[t('黄昏'), t('深夜')]}
        before={landscape(false)}
        after={landscape(true)}
        defaultValue={settings.start}
        aspectRatio={Number(settings.ratio)}
      />
    </div>
  )
}
