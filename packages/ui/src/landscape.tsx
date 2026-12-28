import { clamp } from './internal.js'
import { wrap } from './surface.js'

// Fixed values keep the server and client drawing the same landscape.
export function seed(i: number) {
  return wrap(Math.sin(i * 18.391 + 5.147) * 43758.545, 1)
}
const colors = [
  [0, '101337', '344b82', 'ee948b', '333b64', '131d36'],
  [5, '1b225e', '846e9c', 'ff9485', '665378', '242849'],
  [6.7, '526da8', 'ffb585', 'ffe1a4', 'b97365', '3c4056'],
  [10, '4591db', '99d9f5', 'fff1c9', '769cba', '284760'],
  [15, '397bc6', '86cff9', 'ffedbd', '6793b7', '304e6a'],
  [17.5, '415ea2', 'ff9673', 'ffe7a0', 'c6625e', '433958'],
  [19, '27286c', 'a05e97', 'ff9262', '804674', '282649'],
  [21, '121943', '495590', 'db8093', '42467e', '191e43'],
  [24, '101337', '344b82', 'ee948b', '333b64', '131d36'],
] as const
export function palette(hour: number, cloudy: boolean) {
  const i = colors.findIndex((c) => c[0] > hour)
  const low = colors[Math.max(0, i - 1)],
    high = colors[Math.max(0, i)]
  const t = clamp((hour - low[0]) / (high[0] - low[0]), 0, 1)
  const rgb = (s: string) => [0, 2, 4].map((k) => parseInt(s.slice(k, k + 2), 16))
  return ([1, 2, 3, 4, 5] as const).map((k) => {
    const a = rgb(low[k]),
      b = rgb(high[k]),
      channels = a.map((n, j) => n + (b[j] - n) * t)
    const gray = (channels[0] * 0.27 + channels[1] * 0.53 + channels[2] * 0.2) * 0.87
    return (
      'rgb(' +
      channels.map((n, j) => Math.round(cloudy ? n * 0.4 + gray * 0.6 + j * 6 : n)).join(',') +
      ')'
    )
  })
}
export function Mountains({
  near,
  far,
  snow,
  alpine,
}: {
  near: string
  far: string
  snow: string
  alpine: boolean
}) {
  return (
    <g fill={far}>
      <path d="M0 174 68 139 87 146 137 123 165 137 203 122 236 146 263 138 282 149 360 119 404 143 465 106 504 130 524 125 600 149V300H0Z" />
      <path
        opacity=".24"
        fill={snow}
        d="M0 174 137 123 105 151 74 159 70 178ZM465 106 449 134 438 132 404 143Z"
      />
      <g transform={alpine ? 'translate(0 -63)' : 'translate(0 0)'}>
        <path
          d="M0 92 52 117 64 111 89 132 131 146 170 148 223 173 270 184 322 177 364 164 390 167 444 142 501 129 559 79 600 111V380H0Z"
          fill={near}
          opacity=".42"
        />
        <path
          fill={near}
          opacity=".48"
          d="M0 126 57 140 81 143 164 177 275 191 0 204ZM600 126 533 131 499 165 440 170 354 190 600 210Z"
        />
        {alpine && (
          <>
            <path d="M0 101 44 128 82 91 106 102 174 169 200 161 245 191 325 204 394 159 424 162 516 73 529 91 554 67 600 93V390H0Z" />
            <path
              fill={snow}
              d="M0 101 44 128 82 91 106 102 134 130 86 108 75 119 69 114 27 144ZM516 73 529 91 554 67 600 93 550 80 532 116 525 98 506 101 479 125 489 104 459 128Z"
            />
            <path
              fill={near}
              opacity=".53"
              d="M82 91 123 126 112 126 174 169 110 148 129 168 92 145ZM516 73 529 91 491 148 496 130 468 154 510 95ZM554 67 600 93 600 208 499 221 549 140 538 142 574 102Z"
            />
            <path d="M0 170Q86 209 209 218T478 184L600 166V390H0Z" fill={near} opacity=".6" />
          </>
        )}
      </g>
    </g>
  )
}

export function Shore({
  near,
  far,
  light,
  night,
}: {
  near: string
  far: string
  light: string
  night: number
}) {
  return (
    <g fill={near}>
      <path d="M600 181 572 179 560 187 516 190 496 183 469 190 458 203 437 207 436 214 406 222 401 228 378 235 362 247 346 251 350 253 510 251 600 256Z" />
      <path
        d="M600 181 569 192 493 202 534 205 455 219 451 226 406 238 470 211 458 203 469 190 496 183 516 190 560 187 572 179Z"
        fill={far}
        opacity=".55"
      />
      <path d="M491 185 496 142H506L511 185Z" fill={light} />
      <path d="M501 142H506L511 185H500Z" fill={far} />
      <path d="M494 157H508L509 165H493Z" fill="#a24035" />
      <path d="M491 142H511V145H491ZM494 133L501 126 508 133ZM499 175H502V185H499ZM490 185H514V189H490Z" />
      <path stroke={near} fill={light} strokeWidth="2" d="M496 134H506V142H496Z" />
      <path d="M501 138 284 111 310 173Z" fill="#fff1ab" opacity={night * 0.28} />
      <g transform="translate(511 185)">
        <path d="M0 0V-12H21V0Z" fill={far} />
        <path d="M-2 -12 4 -19H15L23 -12Z" />
        <path d="M6 -9H9V-5H6ZM14 -9H17V-5H14Z" fill={light} />
      </g>
      <path d="M0 249 32 255 68 254 100 266 190 275 257 300H0ZM600 246 572 258 479 271 412 300H600Z" />
    </g>
  )
}
export function Forest({ near, far }: { near: string; far: string }) {
  return (
    <g fill={near}>
      <path d="M0 168Q129 195 240 249Q404 229 600 168V300H0Z" opacity=".53" />
      <path d="M0 213Q173 223 303 271Q425 237 600 205V300H0Z" />
      <path fill={far} d="M62 251Q226 249 351 274L417 300H65Z" opacity=".3" />
      {Array.from({ length: 96 }, (_, i) => {
        const x = seed(i + 123) * 600,
          edge = Math.abs(x - 300) / 300,
          y = 274 - edge * 60 + seed(i + 98) * 31,
          h = 8 + edge * seed(i) * 62
        return (
          <path
            key={i}
            d="M0 -10 -1.3 -5H-.8L-2 -2H-1L-2.5 0H2.5L1 -2H2L.8 -5H1.3Z"
            transform={'translate(' + x + ' ' + y + ') scale(' + h / 10 + ')'}
          />
        )
      })}
    </g>
  )
}
