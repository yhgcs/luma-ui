import { useState } from 'react'
import { Rating } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function RatingExample(settings: Settings<'Rating'>) {
  const [score, setScore] = useState<number>(settings.start)
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 8, maxWidth: '100%' }}>
      <Rating
        label="为本次体验评分"
        value={score}
        onValueChange={setScore}
        disabled={settings.disabled}
        color={settings.color}
      />
      <span style={{ fontSize: 14 }}>
        {['请选择评分', '不满意', '一般', '还不错', '很满意', '非常喜欢'][score]}
      </span>
    </div>
  )
}
