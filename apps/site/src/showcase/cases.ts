import type { ComponentName } from '../catalog'
import { AudioLines, Aperture, Activity, Disc3 } from 'lucide-react'

export const cases = [
  {
    id: 'shop',
    brand: 'Aural',
    name: '耳机商店',
    icon: AudioLines,
    theme: 'light',
    description: '选配耳机、编辑购物袋，走一遍模拟结算流程。',
    components: [
      'TiltCard',
      'ColorSwatch',
      'RollingNumber',
      'MagneticButton',
      'Reaction',
      'Sheet',
      'Steps',
      'Stepper',
      'Rating',
      'Accordion',
      'Button',
      'Dialog',
    ],
    files: ['Shop.tsx', 'shop.css', 'cart.ts', 'storage.ts', 'copy.ts'],
  },
  {
    id: 'studio',
    brand: 'Lenso',
    name: '照片调色台',
    icon: Aperture,
    theme: 'dark',
    description: '选择预设、调整色阶，拖动对比分界线并导出照片。',
    components: [
      'ImageCompare',
      'RangeSlider',
      'Slider',
      'ActionMenu',
      'Button',
      'Segmented',
      'Tooltip',
      'Spinner',
    ],
    files: ['Studio.tsx', 'studio.css', 'develop.ts', 'copy.ts'],
  },
  {
    id: 'pulse',
    brand: 'Pulse',
    name: '运动看板',
    icon: Activity,
    theme: 'light',
    description: '查看每日数据、设置运动目标，记录一次训练。',
    components: [
      'ActivityRings',
      'RollingNumber',
      'TrendChart',
      'Heatmap',
      'Segmented',
      'Sheet',
      'Button',
      'Input',
      'Stepper',
      'Select',
      'Dialog',
      'ActionMenu',
    ],
    files: ['Pulse.tsx', 'pulse.css', 'activity.ts', 'storage.ts', 'copy.ts'],
  },
  {
    id: 'focus',
    brand: 'Still',
    name: '专注播放器',
    icon: Disc3,
    theme: 'dark',
    description: '选择一张唱片、拖动波形，设定专注倒计时。',
    components: [
      'RollingNumber',
      'Dial',
      'Waveform',
      'Reaction',
      'Sheet',
      'Button',
      'Slider',
      'Switch',
      'Segmented',
      'Dialog',
    ],
    files: ['Focus.tsx', 'focus.css', 'recordings.ts', 'timer.ts', 'storage.ts', 'copy.ts'],
  },
] as const satisfies ReadonlyArray<{
  id: string
  brand: string
  name: string
  icon: typeof AudioLines
  theme: 'light' | 'dark'
  description: string
  components: readonly ComponentName[]
  files: readonly string[]
}>
export type CaseStudy = (typeof cases)[number]
export function caseURL(item: CaseStudy) {
  return '#/examples/' + item.id
}
