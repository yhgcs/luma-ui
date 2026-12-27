import { useState } from 'react'
import { MagneticButton } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function MagneticButtonExample(settings: Settings<'MagneticButton'>) {
  const [sent, setSent] = useState(false)
  return (
    <MagneticButton {...settings} onClick={() => setSent(!sent)} pill>
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={sent ? 'M5 12l4 4L19 6' : 'M21 3 3 9.8l7.9 3.3 3.3 7.9L21 3ZM10.9 13.1 21 3'} />
      </svg>
      {sent ? '已发送' : '发送邀请'}
    </MagneticButton>
  )
}
