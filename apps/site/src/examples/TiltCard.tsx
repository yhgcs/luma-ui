import { TiltCard } from 'luma-kit-react'
import type { Settings } from '../controls'

export default function TiltCardExample(settings: Settings<'TiltCard'>) {
  return (
    <TiltCard {...settings} style={{ width: 264 }}>
      <div
        style={{
          borderRadius: 'inherit',
          height: 156,
          padding: '18px 21px',
          boxSizing: 'border-box',
          position: 'relative',
          overflow: 'hidden',
          background:
            'radial-gradient(ellipse at 105% 0,#81c1fa 0,transparent 51%),radial-gradient(ellipse at 76% 110%,#745bed,transparent 55%),linear-gradient(125deg,#10142e,#353782)',
          color: 'white',
          boxShadow: '0 14px 24px -12px #191e5555',
          display: 'grid',
          alignContent: 'space-between',
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 260 160"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          preserveAspectRatio="none"
        >
          {Array.from({ length: 32 }, (_, i) => (
            <path
              key={i}
              d={`M -20 ${75 + i * 3} C 110 ${165 - i * 2},130 ${5 + i * 4},290 ${i * 2 - 16}`}
              fill="none"
              stroke="#e8f2ff"
              opacity=".54"
              strokeWidth=".6"
            />
          ))}
        </svg>
        <b style={{ fontSize: 21, letterSpacing: '-.06em' }}>
          Luma <span style={{ fontWeight: 350 }}>Pass</span>
        </b>
        <span style={{ font: '500 12px monospace', letterSpacing: 2 }}>••••　 2974</span>
      </div>
    </TiltCard>
  )
}
