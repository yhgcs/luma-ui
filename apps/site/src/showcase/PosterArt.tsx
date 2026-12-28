import { useId } from 'react'
import { inks, paper, ribbon, type Design } from './poster'

export function PosterArt({
  design,
  progress,
  mini = false,
}: {
  design: Design
  progress: number
  mini?: boolean
}) {
  const prefix = 'fo' + useId().replace(/\W/g, '')
  const { layout, stops } = design
  const count = mini ? 28 : 58
  const ink = inks[layout]
  return (
    <svg
      aria-hidden="true"
      className="fo-art"
      viewBox="0 0 800 1000"
      width="800"
      height="1000"
      fontFamily="Helvetica Neue, Arial, sans-serif"
    >
      <defs>
        <linearGradient id={prefix + 'dye'} x1="0" y1="0" x2="1" y2="1">
          {stops.map((s, i) => (
            <stop key={i} offset={s.offset / 100} stopColor={s.color} />
          ))}
        </linearGradient>
        <linearGradient id={prefix + 'line'} x1="0" y1="1" x2="1" y2="0">
          {stops
            .slice()
            .reverse()
            .map((s, i) => (
              <stop key={i} offset={1 - s.offset / 100} stopColor={s.color} />
            ))}
        </linearGradient>
        <linearGradient id={prefix + 'gloss'} x1="0" x2="0" y2="1">
          <stop stopColor="#fff" stopOpacity=".75" />
          <stop offset=".08" stopColor="#fff" stopOpacity=".15" />
          <stop offset=".31" stopColor={ink} stopOpacity="0" />
          <stop offset="1" stopColor="#150a39" stopOpacity=".7" />
        </linearGradient>
      </defs>
      <rect width="800" height="1000" fill={paper[layout]} />
      <g>
        {Array.from({ length: count }, (_, i) => {
          const t = i / (count - 1)
          return (
            <g data-band={t} key={i} style={{ transform: ribbon(layout, t, progress) }}>
              <ellipse
                rx="219"
                ry="193"
                fill={'url(#' + prefix + 'dye)'}
                stroke={'url(#' + prefix + 'line)'}
                strokeWidth={layout === 1 ? 10 : 6}
              />
              <ellipse rx="217" ry="190" fill={'url(#' + prefix + 'gloss)'} />
            </g>
          )
        })}
      </g>
      <g fill={ink}>
        <text x="44" y="63" fontSize="32" fontWeight="900" letterSpacing="-1">
          FORMA
        </text>
        <text x="753" y="61" fontSize="21" fontWeight="650" textAnchor="end" letterSpacing="2">
          0{layout + 1}　/　03
        </text>
        <g transform="translate(79 919)">
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x="-4" y="-37" width="8" height="74" transform={'rotate(' + i * 18 + ')'} />
          ))}
        </g>
        <g transform="translate(622 914)">
          {Array.from({ length: 23 }, (_, i) => (
            <rect x={i * 6} key={i} width={i % 5 === 1 ? 5 : i % 2 === 0 ? 3 : 1} height="39" />
          ))}
        </g>
      </g>
    </svg>
  )
}
