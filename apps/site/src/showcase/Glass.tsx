import { useId } from 'react'
import { LiquidGauge } from 'luma-kit-react'
import { flavors, original, type Mix } from './mix'
import './glass.css'

export function Glass({
  mix = original,
  label,
  still = false,
}: {
  mix?: Mix
  label?: string
  still?: boolean
}) {
  const id = 'g' + useId().replace(/:/g, '')
  const has = (n: number) => mix.extras.includes(String(n))
  const level = mix.volume / 5,
    tone = flavors[mix.flavor]
  return (
    <div className="fz-glass" style={{ color: tone.color }} aria-hidden={still}>
      <div className="fz-straw" />
      <div className="fz-vessel">
        <LiquidGauge
          label={label ?? 'Fizz'}
          value={level}
          shape="fill"
          paused={still}
          color={'color-mix(in srgb,' + tone.color + ' ' + (50 + mix.strength * 0.7) + '%,#fff1a2)'}
          bubbles={46}
        />
        <div className="fz-syrup" style={{ height: level * 0.9 + '%' }} />
        <div className="fz-ice" style={{ top: Math.max(0, 97 - level) + '%' }}>
          {has(0) && [0, 1, 2, 3, 4, 5].map((i) => <i key={i} />)}
        </div>
        <div className="fz-type">
          <b>Fizz!</b>
          <span>SODA CLUB</span>
        </div>
      </div>
      <svg className="fz-front" viewBox="0 0 350 500" aria-hidden="true">
        <defs>
          <linearGradient id={id + 'shine'}>
            <stop stopColor="#fff" stopOpacity=".79" />
            <stop offset=".065" stopColor="#fff" stopOpacity=".12" />
            <stop offset=".13" stopColor="#fff" stopOpacity=".61" />
            <stop offset=".18" stopColor="#fff" stopOpacity="0" />
            <stop offset=".76" stopColor="#9e333c" stopOpacity=".04" />
            <stop offset=".875" stopColor="#b45032" stopOpacity=".21" />
            <stop offset=".95" stopColor="#fff" stopOpacity=".39" />
            <stop offset="1" stopColor="#fff" stopOpacity=".75" />
          </linearGradient>
          <radialGradient id={id + 'cherry'} cx=".33" cy=".23">
            <stop stopColor="#ffb494" />
            <stop offset=".24" stopColor="#ff4153" />
            <stop offset=".76" stopColor="#d21647" />
            <stop offset="1" stopColor="#a20d26" />
          </radialGradient>
          <linearGradient id={id + 'lemon'} x2=".4" y2="1">
            <stop stopColor="#ffffa1" />
            <stop offset="1" stopColor="#ffbc0a" />
          </linearGradient>
        </defs>
        <path
          d="M58 115 Q49 126 92 448 Q93 467 175 467 Q257 467 258 448 Q300 126 292 115Z"
          fill={'url(#' + id + 'shine)'}
          stroke="#fff9"
          strokeWidth="2.5"
        />
        <path d="M94 445 Q175 474 256 445 L255 452 Q175 479 95 452Z" fill="#fffc" />
        <ellipse cx="175" cy="114" rx="118" ry="14" fill="#fff1" stroke="#fffc" strokeWidth="4" />
        {has(2) &&
          [
            [-30, 1],
            [15, 1],
            [68, 0.86],
            [-82, 0.96],
          ].map(([a, s]) => (
            <g key={a} transform={'translate(168 131) rotate(' + a + ') scale(' + s + ')'}>
              <path d="M0 0 Q-50-45 1-89 Q50-50 0 0" fill={a < 0 ? '#138246' : '#33ad58'} />
              <path
                d="M0 0V-75 M0-21L15-43 M0-34L-17-57 M0-47L16-64 M0-15L-12-31"
                stroke="#c9ff91"
                strokeWidth="2.2"
                fill="none"
                opacity=".76"
              />
            </g>
          ))}
        {has(1) && (
          <g transform="translate(76 117) rotate(-17) scale(.91 1)">
            <circle r="71" fill="#f89b07" />
            <circle r="67" fill="#ffde05" />
            <circle r="61" fill="#fffcd3" />
            {Array.from({ length: 10 }, (_, i) => (
              <g key={i} transform={'rotate(' + i * 36 + ')'}>
                <path d="M0 -6 -16-51Q-17-57 0-57T16-51Z" fill={'url(#' + id + 'lemon)'} />
                <path
                  d="M-8-49 -1-28 M5-45L2-35"
                  fill="none"
                  stroke="#ffffa6"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </g>
            ))}
            <path d="M0 2V70" stroke="#a96813" strokeOpacity=".45" strokeWidth="3" />
          </g>
        )}
        {has(3) && (
          <g>
            <path
              d="M200 114Q202 51 298 35Q266 66 269 126"
              fill="none"
              stroke="#663e25"
              strokeWidth="5"
            />
            <circle cx="200" cy="114" r="28" fill={'url(#' + id + 'cherry)'} />
            <circle cx="265" cy="131" r="30" fill={'url(#' + id + 'cherry)'} />
          </g>
        )}
        {Array.from({ length: 39 }, (_, i) => {
          const x = 101 + ((i * 241) % 147),
            y = 162 + ((i * 173) % 265),
            r = 1 + ((i * 17) % 8) * 0.42
          return (
            <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
              <circle r={r} fill="#fff3" stroke="#fff5" />
              <circle cx={-r * 0.36} cy={-r * 0.36} r={r * 0.41} fill="#fffa" />
            </g>
          )
        })}
      </svg>
    </div>
  )
}
