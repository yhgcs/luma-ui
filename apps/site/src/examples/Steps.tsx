import { useT } from '../i18n'
import { useState } from 'react'
import { Button, Steps } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function StepsExample(settings: Settings<'Steps'>) {
  const t = useT()
  const [index, go] = useState<number>(settings.start)
  return (
    <div style={{ width: 280, maxWidth: '100%', display: 'grid', justifyItems: 'center', gap: 22 }}>
      <Steps
        label={t('设置进度')}
        items={[t('账户'), t('偏好'), t('完成')]}
        current={index}
        onStepChange={settings.allowBack ? go : undefined}
      />
      <Button size="sm" variant="solid" pill onClick={() => go((index + 1) % 3)}>
        {index === 2 ? t('重新设置') : t('下一步')}
      </Button>
    </div>
  )
}
