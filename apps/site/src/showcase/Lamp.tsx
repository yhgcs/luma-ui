import { memo, useId } from 'react'

export type Light = {
  tone: [number, number]
  aim: [number, number]
  level: number
}

export function tint({ tone: [h, s] }: Light, lightness = 65) {
  return 'hsl(' + h + ' ' + s + '% ' + lightness + '%)'
}

// Layer a diffuse reflection on the wall, a pool on the table and sharp
// specular highlights on the metal. All three follow the same light source.
export const Lamp = memo(function Lamp({
  light,
  on = true,
  small = false,
}: {
  light: Light
  on?: boolean
  small?: boolean
}) {
  const prefix = 'ha' + useId().replace(/[^A-Za-z0-9_-]/g, '')
  const paint = (name: string) => 'url(#' + prefix + name + ')'
  const {
    aim: [x, y],
    level,
  } = light
  const hue = tint(light, 54),
    sunny = tint(light, 75),
    white = tint(light, 94)
  const shift = (x - 50) * 5.6
  const focus = 475 + shift
  const pool = 652 - y * 1.28
  const intensity = level / 100
  const opaque = on ? intensity : 0
  const shade = on ? sunny : '#6e717c'
  const edge = on ? white : '#b2b2b7'
  const dome = 'M273 338C273 222 342 137 460 137S647 222 647 338Z'
  const stem =
    'M433 348C447 430 434 525 415 550C405 562 369 569 329 574C313 576 309 582 315 587C349 603 572 602 605 587C612 582 606 576 591 574C550 569 516 562 505 550C485 524 473 430 487 348Z'
  return (
    <svg
      viewBox={small ? '202 104 516 516' : '0 0 920 760'}
      className="ha-lamp"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id={prefix + 'wall'}>
          <stop stopColor={sunny} stopOpacity=".99" />
          <stop offset=".24" stopColor={hue} stopOpacity=".77" />
          <stop offset=".55" stopColor={hue} stopOpacity=".27" />
          <stop offset="1" stopColor={hue} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={prefix + 'spot'}>
          <stop stopColor={white} />
          <stop offset=".25" stopColor={sunny} />
          <stop offset=".55" stopColor={hue} stopOpacity=".54" />
          <stop offset="1" stopColor={hue} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={prefix + 'table'} x2="0" y2="1">
          <stop stopColor="#252325" />
          <stop offset=".08" stopColor="#353031" />
          <stop offset=".46" stopColor="#242125" />
          <stop offset=".96" stopColor="#101012" />
          <stop offset="1" stopColor="#0f0e10" />
        </linearGradient>
        <linearGradient id={prefix + 'beam'} x1="0" x2="1">
          <stop stopColor={hue} stopOpacity="0" />
          <stop offset=".17" stopColor={sunny} stopOpacity=".29" />
          <stop offset=".5" stopColor={white} stopOpacity=".72" />
          <stop offset=".8" stopColor={sunny} stopOpacity=".29" />
          <stop offset="1" stopColor={hue} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={prefix + 'rim'} x1="0" x2="1">
          <stop stopColor="#19191a" />
          <stop offset=".045" stopColor="#fcf6ea" />
          <stop offset=".09" stopColor="#292527" />
          <stop offset=".21" stopColor="#837e7d" />
          <stop offset=".37" stopColor="#151416" />
          <stop offset=".51" stopColor="#09090b" />
          <stop offset=".78" stopColor="#48454a" />
          <stop offset=".92" stopColor="#eeebe6" />
          <stop offset=".98" stopColor="#403d40" />
          <stop offset="1" stopColor="#0e0e0e" />
        </linearGradient>
        <radialGradient id={prefix + 'head'} cx="33%" cy="9%" r="99%">
          <stop stopColor="#8f8b87" />
          <stop offset=".23" stopColor="#444145" />
          <stop offset=".43" stopColor="#262429" />
          <stop offset=".76" stopColor="#0c0c0f" />
          <stop offset=".92" stopColor="#161519" />
          <stop offset="1" stopColor="#28272d" />
        </radialGradient>
        <linearGradient id={prefix + 'horizon'} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#0e0e11" stopOpacity="0" />
          <stop offset=".69" stopColor="#100f13" stopOpacity=".12" />
          <stop offset=".83" stopColor="#131115" stopOpacity=".92" />
          <stop offset=".97" stopColor="#201f24" />
          <stop offset="1" stopColor="#423d3b" />
        </linearGradient>
        <linearGradient id={prefix + 'stem'} x1="0" x2="1">
          {[
            [0, '#161518'],
            [0.19, '#696365'],
            [0.32, '#1b1a1c'],
            [0.4, shade],
            [0.426, edge],
            [0.443, '#675e57'],
            [0.466, '#2e2928'],
            [0.51, '#161518'],
            [0.54, '#373537'],
            [0.578, edge],
            [0.598, shade],
            [0.62, '#292726'],
            [0.71, '#161519'],
            [0.93, '#68666b'],
            [1, '#1e1d20'],
          ].map(([at, c]) => (
            <stop key={at} offset={at} stopColor={String(c)} />
          ))}
        </linearGradient>
        <radialGradient id={prefix + 'contact'}>
          <stop stopColor="#080607" />
          <stop offset=".53" stopColor="#090607" stopOpacity=".86" />
          <stop offset="1" stopColor="#080607" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={prefix + 'diffuser'} cx="50%" cy="70%" r="60%">
          <stop stopColor={white} />
          <stop offset=".42" stopColor={white} />
          <stop offset=".92" stopColor={sunny} />
          <stop offset="1" stopColor={hue} />
        </radialGradient>
        <linearGradient id={prefix + 'fade'} x2="0" y2="1">
          <stop stopColor="#101012" stopOpacity=".37" />
          <stop offset=".32" stopColor="#101012" stopOpacity="0" />
          <stop offset=".73" stopColor="#101012" stopOpacity="0" />
          <stop offset="1" stopColor="#101012" />
        </linearGradient>
        <clipPath id={prefix + 'hood'}>
          <path d={dome} />
        </clipPath>
        {!small &&
          [2, 8, 25].map((n) => (
            <filter
              key={n}
              id={prefix + 'blur' + n}
              x="-80%"
              y="-200%"
              width="260%"
              height="500%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur stdDeviation={n} />
            </filter>
          ))}
        {!small && (
          <pattern
            id={prefix + 'wood'}
            width="370"
            height="12"
            patternUnits="userSpaceOnUse"
            patternTransform="skewX(-39)"
          >
            {[0.8, 2, 3.7, 5.1, 8.9, 10.4].map((y, i) => (
              <path
                key={y}
                stroke={i % 3 ? '#080402' : '#fff0da'}
                opacity={i % 3 ? 0.29 : 0.19}
                strokeWidth={i % 2 ? 0.55 : 0.93}
                fill="none"
                d={`M0 ${y}q96 -1 185 0t185 0`}
              />
            ))}
          </pattern>
        )}
      </defs>
      <path fill="#1d1b20" d="M0 0H920V760H0Z" />
      <ellipse
        fill={paint('wall')}
        opacity={opaque}
        cx={focus}
        cy={pool - 134}
        rx={665 - y * 2.3}
        ry={646 - y * 2.5}
      />
      <path fill={paint('table')} d="M0 514H920V760H0Z" />
      <g opacity={opaque}>
        <ellipse cx={focus} cy={pool} rx={600 - y * 1.86} ry={138 - y * 0.5} fill={paint('spot')} />
        <path
          d={`M285 338H635L${focus + 317} ${pool}H${focus - 317}Z`}
          fill={paint('beam')}
          opacity=".47"
          filter={small ? undefined : paint('blur25')}
        />
        <ellipse cx="460" cy="352" rx="343" ry="140" fill={paint('wall')} opacity=".7" />
      </g>
      {!small && <path fill={paint('wood')} d="M0 514H920V760H0Z" opacity=".25" />}
      <ellipse cx={460 - shift * 0.47} cy="603" rx="305" ry="37" fill={paint('contact')} opacity=".55" />
      <ellipse cx="460" cy="592" rx="185" ry="17" fill={paint('contact')} />
      <path fill={paint('rim')} d="M311 583H609V590C609 611 311 611 311 590Z" />
      <path fill="#151417" d="M311 585C311 606 609 606 609 585V589C609 610 311 610 311 589Z" />
      <path fill={paint('stem')} d={stem} />
      <path
        d="M315 585Q335 595 436 595T605 585C497 565 490 545 488 514C473 554 407 572 315 585Z"
        fill={paint('rim')}
        opacity=".27"
      />
      <path d={stem} fill="none" stroke={shade} opacity=".72" strokeWidth="1.2" />
      <path d={dome} fill={paint('head')} stroke={edge} strokeWidth="1" strokeOpacity=".49" />
      <g clipPath={'url(#' + prefix + 'hood)'}>
        <path d={dome} fill={paint('horizon')} />
        <path
          d="M277 337Q268 139 463 137Q321 146 303 338Z"
          fill="#fff5e8"
          opacity=".15"
          filter={small ? undefined : paint('blur8')}
        />
        <path
          d="M291 259C287 207 357 131 456 139C376 145 320 205 291 259Z"
          fill="#fffaf8"
          opacity=".7"
          filter={small ? undefined : paint('blur2')}
        />
        <path
          d="M335 183Q340 176 373 153L394 150C333 199 318 273 318 309L292 303C296 265 305 223 335 183Z"
          fill="#fff"
          opacity=".09"
          filter={small ? undefined : paint('blur2')}
        />
        <path d="M301 289C307 217 360 154 424 141Q320 173 301 289Z" fill="#fff" opacity=".46" />
        <path
          d="M588 178C651 221 657 320 641 341C631 251 623 227 588 178Z"
          fill={edge}
          opacity=".35"
          filter={small ? undefined : paint('blur8')}
        />
        <path
          d="M594 184C640 230 635 308 636 332L629 316C631 246 614 213 594 184Z"
          fill="#eeeaf5"
          opacity=".75"
          filter={small ? undefined : paint('blur2')}
        />
        <path
          d="M278 337Q467 305 637 337"
          fill="none"
          stroke={shade}
          strokeWidth="12"
          opacity=".24"
          filter={small ? undefined : paint('blur8')}
        />
      </g>
      <ellipse cx="460" cy="337" rx="187.4" ry="23" fill={paint('rim')} />
      <ellipse cx="460" cy="339" rx="184" ry="20" fill="#444147" />
      <g opacity={on ? Math.min(1, opaque * 2.5) : 0}>
        <ellipse cx="460" cy="339" rx="185" ry="21" fill={paint('diffuser')} />
        <ellipse
          cx="460"
          cy="341"
          rx="179"
          ry="21"
          fill={white}
          opacity=".72"
          filter={small ? undefined : paint('blur8')}
        />
        {!small && (
          <ellipse
            cx="460"
            cy="350"
            rx="173"
            ry="26"
            fill={sunny}
            opacity={opaque * 0.74}
            filter={paint('blur25')}
          />
        )}
      </g>
      <path d="M275 340C324 367 594 368 645 340" stroke={edge} strokeWidth="1" fill="none" />
      <path fill={paint('fade')} d="M0 0H920V760H0Z" />
    </svg>
  )
})
