import { useT } from '../i18n'
import { useState } from 'react'
import { Rating } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function RatingExample(settings: Settings<'Rating'>) {
  const t = useT()
  const [score, setScore] = useState<number>(settings.start)
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 8, maxWidth: '100%' }}>
      <Rating
        formatLabel={(n) => (n === 1 ? t('1 星') : n + t(' 星'))}
        label={t('为本次体验评分')}
        value={score}
        onValueChange={setScore}
        disabled={settings.disabled}
        color={settings.color}
      />
      <span style={{ fontSize: 14 }}>
        {[t('请选择评分'), t('不满意'), t('一般'), t('还不错'), t('很满意'), t('非常喜欢')][score]}
      </span>
    </div>
  )
}
