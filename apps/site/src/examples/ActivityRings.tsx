import { useT } from '../i18n'
import { useState } from 'react'
import { ActivityRings, Button } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function ActivityRingsExample(settings: Settings<'ActivityRings'>) {
  const t = useT()
  const [progress, setProgress] = useState<number>(settings.start)
  return (
    <ActivityRings
      label={t('今日目标')}
      size={settings.diameter}
      thickness={settings.thickness}
      rings={[
        { label: t('步行'), value: progress, color: '#ff386a', endColor: '#ff9658' },
        { label: t('锻炼'), value: Math.round(progress * 0.78), color: '#58b715', endColor: '#a6de36' },
        { label: t('站立'), value: Math.round(progress * 0.55), color: '#087ec7', endColor: '#35c4de' },
      ]}
    >
      <Button
        variant="ghost"
        pill
        size="sm"
        aria-label={progress === 100 ? t('重新开始 ↻') : t('增加进度 +10')}
        onClick={() => setProgress(progress === 100 ? 0 : Math.min(progress + 10, 100))}
      >
        {progress === 100 ? '↻' : '+10'}
      </Button>
    </ActivityRings>
  )
}
