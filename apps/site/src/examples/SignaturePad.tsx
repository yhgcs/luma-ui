import { useT } from '../i18n'
import { SignaturePad } from 'luma-kit-react'
import type { Settings } from '../controls'
export default function SignaturePadExample(settings: Settings<'SignaturePad'>) {
  const t = useT()
  return (
    <SignaturePad
      {...settings}
      label={t('手写签名')}
      undoLabel={t('撤销')}
      clearLabel={t('清空')}
      defaultValue={[
        [
          [42, 74],
          [64, 51],
          [99, 29],
          [120, 24],
          [119, 48],
          [94, 96],
          [74, 90],
          [120, 49],
          [160, 41],
          [134, 66],
          [158, 78],
          [181, 45],
          [169, 77],
          [189, 55],
          [201, 75],
          [228, 48],
          [204, 78],
          [259, 58],
        ],
        [
          [96, 95],
          [173, 86],
          [227, 89],
        ],
      ]}
    />
  )
}
