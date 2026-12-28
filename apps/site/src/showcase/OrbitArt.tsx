import { useId } from 'react'

// Each piece of dust has a deterministic position, including during SSR.
export function OrbitArt({ ratio = 0.55 }: { ratio?: number }) {
  const prefix = 'orb' + useId().replace(/\W/g, '')
  const fill = (k: string) => 'url(#' + prefix + k + ')'
  return (
    <svg className="or-system" viewBox="0 0 620 400" aria-hidden="true" width="620" height="400">
      <defs>
        <radialGradient id={prefix + 'a'} cx="33%" cy="22%" r="82%">
          <stop stopColor="#fffbec" />
          <stop offset=".21" stopColor="#ffe3bb" />
          <stop offset=".57" stopColor="#ff9a59" />
          <stop offset=".84" stopColor="#eb5e44" />
          <stop offset="1" stopColor="#702b7e" />
        </radialGradient>
        <linearGradient id={prefix + 'b'} x2=".62" y2="1">
          <stop stopColor="#fff2cc" />
          <stop offset=".49" stopColor="#ffaa7a" />
          <stop offset="1" stopColor="#7243a3" />
        </linearGradient>
        <radialGradient id={prefix + 'c'}>
          <stop stopColor="#ff996b" />
          <stop offset=".74" stopColor="#ed8479" stopOpacity=".48" />
          <stop offset="1" stopColor="#f07c7c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={prefix + 'd'} cx="32%" cy="16%" r="86%">
          <stop stopColor="#fff" />
          <stop offset=".48" stopColor="#d3cef9" />
          <stop offset="1" stopColor="#7553d9" />
        </radialGradient>
        <clipPath id={prefix + 'front'}>
          <path d="M-270 0H270V120H-270Z" />
        </clipPath>
      </defs>
      {Array.from({ length: 69 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 107) % 620}
          cy={(i * 177) % 387}
          fill="#fff9e6"
          opacity={0.3 + (i % 8) / 13}
          r={0.55 + ((i * 21) % 5) * 0.23}
        />
      ))}
      <g transform="translate(349 210)">
        <circle r="188" fill={fill('c')} />
        {[0, 1, 2].map((i) => (
          <ellipse
            key={i}
            rx={206 + i * 37}
            ry={73 + i * 14}
            fill="none"
            stroke="#ebeaff"
            strokeWidth={i ? 1.3 : 2.4}
            opacity={0.77 - i * 0.18}
            transform="rotate(-26)"
          />
        ))}
        <circle r="119" fill={fill('a')} stroke={fill('b')} strokeWidth="3" />
        <g transform="rotate(-26)">
          <g clipPath={fill('front')}>
            {[0, 1, 2].map((i) => (
              <ellipse
                key={i}
                rx={206 + i * 37}
                ry={73 + i * 14}
                stroke={i === 0 ? '#fff3e1' : '#f8e9ff'}
                strokeWidth={i ? 1.6 : 3}
                fill="none"
              />
            ))}
          </g>
          <g
            style={{
              transform:
                'translate(' +
                -243 * Math.cos(ratio * Math.PI) +
                'px,' +
                87 * Math.sin(ratio * Math.PI) +
                'px)',
            }}
            className="or-moon"
          >
            <circle fill={fill('d')} r="21" />
          </g>
          <circle cx="-208" cy="-67" r="7" fill="#ffe2bd" />
          <circle cx="206" cy="0" r="10" fill="#ffe5c4" />
        </g>
      </g>
      <path
        d="M107 89Q107 110 129 110Q107 110 107 132Q107 110 86 110Q107 110 107 89M555 232Q555 244 567 244Q555 244 555 256Q555 244 543 244Q555 244 555 232"
        fill="#fff9dc"
      />
    </svg>
  )
}
