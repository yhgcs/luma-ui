'use client'

import { useState } from 'react'
import { ActivityRings, Button, Dial, MagneticButton, RollingNumber, Sheet } from 'luma-kit-react'
import 'luma-kit-react/style.css'

export default function MotionPanel() {
  const [target, save] = useState(45)
  const [draft, edit] = useState(target)
  const [open, show] = useState(false)
  const minutes = 32
  return (
    <section aria-label="每日阅读目标" style={{ display: 'grid', justifyItems: 'center', gap: 16 }}>
      <ActivityRings
        label="阅读分钟数"
        size={188}
        rings={[{ label: '已读', value: minutes, max: target, color: '#4359ee', endColor: '#a376ff' }]}
      >
        <b>
          <RollingNumber value={Math.min(100, Math.round((minutes / target) * 100))} />%
        </b>
      </ActivityRings>
      <span>
        已读 {minutes} 分钟，目标 <RollingNumber value={target} /> 分钟
      </span>
      <MagneticButton
        variant="solid"
        pill
        onClick={() => {
          edit(target)
          show(true)
        }}
      >
        调整目标
      </MagneticButton>
      <Sheet
        title="阅读目标"
        open={open}
        side="bottom"
        onOpenChange={show}
        footer={
          <div style={{ display: 'flex', gap: 12, justifyContent: 'end' }}>
            <Button variant="secondary" onClick={() => show(false)}>
              取消
            </Button>
            <Button
              onClick={() => {
                save(draft)
                show(false)
              }}
            >
              保存目标
            </Button>
          </div>
        }
      >
        <div style={{ display: 'grid', justifyItems: 'center', padding: 20 }}>
          <Dial
            label="目标分钟数"
            min={5}
            max={120}
            step={5}
            value={draft}
            onValueChange={edit}
            size={180}
            formatValue={(n) => n + ' 分'}
          />
        </div>
      </Sheet>
    </section>
  )
}
