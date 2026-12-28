import { useState } from 'react'
import { useT } from '../i18n'
import { ConfettiButton } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function ConfettiButtonExample(settings: Settings<'ConfettiButton'>) {
  const t = useT()
  const [n, count] = useState(0)
  return (
    <ConfettiButton {...settings} onClick={() => count((v) => v + 1)}>
      {t('庆祝一下')} {n > 0 && '· ' + n}
    </ConfettiButton>
  )
}
