import { useT } from '../i18n'
import { FlowCanvas } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function FlowCanvasExample(settings: Settings<'FlowCanvas'>) {
  const t = useT()
  return (
    <div style={{ width: 300, maxWidth: '100%' }}>
      <FlowCanvas
        label={t('清洗流程')}
        height={176}
        nodeWidth={78}
        defaultValue="b"
        {...settings}
        defaultNodes={[
          { id: 'a', label: t('输入源'), x: 0, y: 15 },
          { id: 'b', label: t('去重'), x: 50, y: 85 },
          { id: 'c', label: t('输出'), x: 100, y: 15 },
        ]}
        edges={[
          { from: 'a', to: 'b' },
          { from: 'b', to: 'c' },
        ]}
      />
    </div>
  )
}
