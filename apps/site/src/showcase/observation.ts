export const worlds = [
  {
    name: 'Vesper',
    label: ['暮星', 'Vesper'],
    kind: ['气态巨行星', 'Gas giant'],
    surface: 'gas',
    start: 18,
    period: 318,
    moons: 17,
    detail: [
      '两圈冰尘之间是一条狭长的暗缝。沿赤道向西，寻找琥珀色云带里缓缓旋转的风眼。',
      'A fine gap separates two rings of ice and dust. Turn west along the equator to find a storm in the amber clouds.',
    ],
  },
  {
    name: 'Lyra',
    label: ['弦星', 'Lyra'],
    kind: ['冰封海洋', 'Ocean world'],
    surface: 'ice',
    start: 120,
    period: 95,
    moons: 3,
    detail: [
      '长夜里，海面凝成一整片蓝冰。淡青色的裂纹沿着冰盖边缘向下延伸。',
      'An ocean turns to blue ice in the long night. Follow the fine turquoise seams around the polar cap.',
    ],
  },
  {
    name: 'Cinder',
    label: ['烬星', 'Cinder'],
    kind: ['熔岩行星', 'Volcanic world'],
    surface: 'volcanic',
    start: 270,
    period: 42,
    moons: 1,
    detail: [
      '暗红色岩层之间，熔岩沿断裂带发出橙光。转向背光面，看看光带如何连成一片。',
      'Streams of glowing lava cross the red rock. Turn to the night side to see how the bright fissures join.',
    ],
  },
] as const
export interface Observation {
  id: string
  world: number
  angle: number
  text: string
}
export const recordsOK = (v: unknown): v is Observation[] =>
  Array.isArray(v) &&
  v.length <= 60 &&
  new Set(v.map((s) => s?.id)).size === v.length &&
  v.every(
    (s) =>
      s &&
      typeof s.id === 'string' &&
      s.id &&
      Number.isInteger(s.world) &&
      worlds[s.world] &&
      Number.isInteger(s.angle) &&
      s.angle >= 0 &&
      s.angle < 360 &&
      typeof s.text === 'string' &&
      s.text.trim() &&
      s.text.length <= 240,
  )
