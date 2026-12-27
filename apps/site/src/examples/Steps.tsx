import { useState } from 'react'
import { Button, Steps } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function StepsExample(settings: Settings<'Steps'>) {
  const [index, go] = useState<number>(settings.start)
  return (
    <div style={{ width: 280, maxWidth: '100%', display: 'grid', justifyItems: 'center', gap: 22 }}>
      <Steps
        label="设置进度"
        items={['账户', '偏好', '完成']}
        current={index}
        onStepChange={settings.allowBack ? go : undefined}
      />
      <Button size="sm" variant="solid" pill onClick={() => go((index + 1) % 3)}>
        {index === 2 ? '重新设置' : '下一步'}
      </Button>
    </div>
  )
}
