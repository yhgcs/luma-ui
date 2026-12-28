'use client'

import { useState } from 'react'
import { ActivityRings, Button, Dial, MagneticButton, RollingNumber, Sheet } from 'luma-kit-react'
import 'luma-kit-react/style.css'

export default function MotionPanel({ en = false }: { en?: boolean }) {
  const [target, save] = useState(45)
  const [draft, edit] = useState(target)
  const [open, show] = useState(false)
  const minutes = 32
  return (
    <section
      aria-label={en ? 'Daily reading goal' : '每日阅读目标'}
      style={{ display: 'grid', justifyItems: 'center', gap: 16 }}
    >
      <ActivityRings
        label={en ? 'Minutes read' : '阅读分钟数'}
        size={188}
        rings={[
          {
            label: en ? 'Read' : '已读',
            value: minutes,
            max: target,
            color: '#4359ee',
            endColor: '#a376ff',
          },
        ]}
      >
        <b>
          <RollingNumber value={Math.min(100, Math.round((minutes / target) * 100))} />%
        </b>
      </ActivityRings>
      <span>
        {en ? 'Read ' : '已读 '}
        {minutes}
        {en ? ' of ' : ' 分钟，目标 '}
        <RollingNumber value={target} />
        {en ? ' min' : ' 分钟'}
      </span>
      <MagneticButton
        variant="solid"
        pill
        onClick={() => {
          edit(target)
          show(true)
        }}
      >
        {en ? 'Adjust goal' : '调整目标'}
      </MagneticButton>
      <Sheet
        title={en ? 'Reading goal' : '阅读目标'}
        closeLabel={en ? 'Close panel' : '关闭面板'}
        open={open}
        side="bottom"
        onOpenChange={show}
        footer={
          <div style={{ display: 'flex', gap: 12, justifyContent: 'end' }}>
            <Button variant="secondary" onClick={() => show(false)}>
              {en ? 'Cancel' : '取消'}
            </Button>
            <Button
              onClick={() => {
                save(draft)
                show(false)
              }}
            >
              {en ? 'Save goal' : '保存目标'}
            </Button>
          </div>
        }
      >
        <div style={{ display: 'grid', justifyItems: 'center', padding: 20 }}>
          <Dial
            label={en ? 'Target minutes' : '目标分钟数'}
            min={5}
            max={120}
            step={5}
            value={draft}
            onValueChange={edit}
            size={180}
            formatValue={(n) => n + (en ? ' min' : ' 分')}
          />
        </div>
      </Sheet>
    </section>
  )
}
