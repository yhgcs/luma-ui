import { useId } from 'react'

function noise(n: number) {
  const f = Math.sin(n * 843.09) * 11422.742
  return f - Math.floor(f)
}
export function Bread({ recipe = 0 }: { recipe?: number }) {
  const id = 'loaf' + useId().replace(/:/g, '')
  const fill = (name: string) => 'url(#' + id + name + ')'
  const body =
    recipe === 0
      ? 'M36 243Q28 166 116 100C166 21 337 25 393 92Q471 121 473 242L438 265Q386 188 281 197L233 202Q152 203 76 270Z'
      : recipe === 1
        ? 'M54 216C49 106 131 36 250 39C405 30 484 138 444 245C419 329 111 343 67 268Q53 245 54 216Z'
        : 'M46 239C10 165 80 107 115 97L352 27Q445 4 468 92L478 172Q481 224 405 248L165 307Q85 340 46 239Z'
  return (
    <svg viewBox="0 0 510 352" width="100%" aria-hidden="true" style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id={id + 'glaze'} cx=".45" cy=".13" r=".94">
          <stop stopColor="#fff0a7" />
          <stop offset=".24" stopColor="#ffbd4e" />
          <stop offset=".53" stopColor="#dc741f" />
          <stop offset=".8" stopColor="#a14110" />
          <stop offset="1" stopColor="#67260a" />
        </radialGradient>
        <linearGradient id={id + 'brown'} x2=".22" y2="1">
          <stop stopColor="#de8226" />
          <stop offset=".19" stopColor="#ffc260" />
          <stop offset=".4" stopColor="#e7872a" />
          <stop offset=".78" stopColor="#a44517" />
          <stop offset="1" stopColor="#541c0b" />
        </linearGradient>
        <linearGradient id={id + 'light'} x2=".8" y2=".58">
          <stop stopColor="#a6410c" />
          <stop offset=".25" stopColor="#ec9433" />
          <stop offset=".52" stopColor="#ffe091" />
          <stop offset=".7" stopColor="#c35b15" />
          <stop offset="1" stopColor="#973612" />
        </linearGradient>
        <clipPath id={id + 'clip'}>
          <path d={body} />
        </clipPath>
      </defs>
      <ellipse cx="254" cy="294" rx={recipe === 0 ? 195 : 215} ry="17" fill="#90551c" opacity=".17" />
      <g strokeLinejoin="round" strokeLinecap="round">
        {recipe === 0 ? (
          <g>
            <path fill={fill('brown')} d={body} />
            {[0, 1].map((n) => (
              <g key={n} transform={n ? 'translate(510) scale(-1 1)' : ''}>
                <path
                  d="M74 147Q33 176 35 212C27 235 65 296 90 297Q99 297 95 283L89 255Q100 235 99 212Z"
                  fill={fill('glaze')}
                  stroke="#8e3513"
                  strokeWidth="2"
                />
                <path
                  d="M30 217Q42 135 123 117L147 221Q111 236 83 266Q44 256 30 217Z"
                  fill={fill('brown')}
                  stroke="#a74d19"
                  strokeWidth="3"
                />
                <path
                  d="M58 158Q91 87 175 77L224 195Q175 212 138 242C108 240 60 186 58 158Z"
                  fill={fill('glaze')}
                  stroke="#ac4c13"
                  strokeWidth="3"
                />
                <path
                  d="M105 109Q125 77 183 65L245 203Q187 222 175 226Q123 202 105 109Z"
                  fill={fill('brown')}
                  stroke="#892909"
                  strokeWidth="2"
                />
                <g fill="none" stroke="#ffe49a">
                  {Array.from({ length: 6 }, (_, i) => (
                    <g
                      key={i}
                      opacity={0.27 + noise(i) * 0.49}
                      strokeWidth={(i % 2) + 1}
                      transform={'translate(' + i * 4 + ' ' + -i * 2 + ')'}
                    >
                      <path d="M61 160Q72 209 117 229M108 112Q123 181 151 198M34 214Q44 236 73 251M51 254Q60 270 71 277" />
                    </g>
                  ))}
                </g>
                <path d="M74 147Q88 108 112 112L124 156Q111 154 97 163Z" opacity=".36" fill="#ffed9f" />
              </g>
            ))}
            <path
              d="M147 78C183 25 318 23 361 74Q372 127 309 204Q258 234 205 202Q160 154 147 78Z"
              fill={fill('glaze')}
              stroke="#aa460e"
              strokeWidth="3"
            />
            <path
              d="M177 66C199 37 299 30 330 65Q320 146 287 214L229 216Q192 162 177 66Z"
              fill={fill('brown')}
              stroke="#a64411"
              strokeWidth="2"
            />
            <path
              d="M208 50Q235 28 303 48Q310 140 268 220Q250 230 241 211Q210 135 208 50Z"
              fill={fill('glaze')}
            />
            {Array.from({ length: 13 }, (_, i) => (
              <path
                key={i}
                d={
                  'M' +
                  (175 + i * 12) +
                  ' ' +
                  (59 + noise(i) * 11) +
                  'Q' +
                  (193 + i * 9) +
                  ' ' +
                  (156 + noise(i) * 24) +
                  ' ' +
                  (224 + i * 5) +
                  ' ' +
                  (195 + noise(i) * 16)
                }
                fill="none"
                stroke={i % 3 ? '#ffc76e' : '#9a3911'}
                strokeWidth={1 + noise(i) * 3}
                opacity=".54"
              />
            ))}
            <path
              d="M192 88Q232 57 286 79M222 93Q239 77 263 87"
              stroke="#fff5bc"
              opacity=".64"
              strokeWidth="9"
              fill="none"
            />
          </g>
        ) : (
          <>
            <path d={body} fill={fill('glaze')} stroke="#ab4f1c" strokeWidth="3" />
            <g clipPath={'url(#' + id + 'clip)'}>
              {recipe === 1 ? (
                <g transform="rotate(-24 255 178)">
                  {Array.from({ length: 4 }, (_, i) => (
                    <g key={i} transform={'translate(' + (117 + i * 71) + ' 56)'}>
                      <path d="M8 0Q-30 123 16 187Q-58 98 8 0" fill="#77320f" />
                      <path d="M10 0Q-17 96 33 187Q-46 131 10 0" fill="#ffe69c" />
                      <path d="M11 17Q-8 94 11 136" stroke="#ffedc2" strokeWidth="6" fill="none" />
                    </g>
                  ))}
                </g>
              ) : (
                <g transform="rotate(-16 250 168)">
                  {Array.from({ length: 34 }, (_, i) => {
                    const x = 61 + (i % 7) * 57 + noise(i) * 20,
                      y = 106 + Math.floor(i / 7) * 40 + noise(i) * 9
                    return (
                      <g key={i}>
                        <ellipse cx={x} cy={y} rx="10" ry="7" fill="#8a300e" />
                        <path
                          d={'M' + (x - 7) + ' ' + (y + 3) + 'q8 7 20 -1'}
                          stroke="#ffd262"
                          strokeWidth="5"
                          fill="none"
                        />
                        <path
                          d={'M' + x + ' ' + (y + 2) + 'q-23 -29 -5 -20t25 -8q-5 20 -20 28'}
                          fill="#3c6030"
                        />
                      </g>
                    )
                  })}
                </g>
              )}
            </g>
          </>
        )}
        <g clipPath={'url(#' + id + 'clip)'}>
          {Array.from({ length: 376 }, (_, i) => (
            <ellipse
              key={i}
              transform={
                'translate(' +
                noise(i) * 512 +
                ' ' +
                noise(i + 95) * 310 +
                ') rotate(' +
                noise(i + 81) * 180 +
                ')'
              }
              rx={noise(i + 281) * 4 + 0.7}
              ry={0.6 + noise(i) * 1.7}
              opacity={0.15 + 0.4 * noise(i + 84)}
              fill={i % 3 === 1 ? '#742508' : '#fff3ac'}
            />
          ))}
        </g>
        {Array.from({ length: 17 }, (_, i) => (
          <path
            key={i}
            d={
              'M' +
              (90 + noise(i + 31) * 322) +
              ' ' +
              (254 + noise(i + 190) * 66) +
              'l4 -5 5 4 -1 2 -5 2Z'
            }
            fill={i % 2 ? '#e79b3c' : '#ab5622'}
            opacity=".81"
          />
        ))}
      </g>
    </svg>
  )
}
