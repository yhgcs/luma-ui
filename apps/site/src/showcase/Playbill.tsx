const pairs = [
  ['#ee4329', '#1a1a16'],
  ['#143bd5', '#eff7ff'],
  ['#d7f65c', '#14412e'],
  ['#edb2ce', '#422bdb'],
  ['#f9a826', '#b82718'],
  ['#154f4a', '#cbeee4'],
]
export function Playbill({ film, mini = false }: { film: number; mini?: boolean }) {
  const [paper, ink] = pairs[film]
  return (
    <svg
      viewBox="0 0 400 480"
      aria-hidden="true"
      width="100%"
      height="100%"
      preserveAspectRatio={mini ? 'xMidYMid slice' : 'xMidYMid meet'}
      style={{ background: paper }}
      fill={ink}
    >
      {film === 0 ? (
        <g>
          <circle cx="200" cy="223" r="153" />
          <path fill={paper} d="M24 273Q192 93 366 209Q278 362 24 273Z" />
          <circle cx="201" cy="227" r="63" />
          <circle cx="226" cy="207" r="13" fill={paper} />
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={'M0 ' + (293 + i * 17) + 'h400v' + (1 + i * 2) + 'H0Z'} />
          ))}
        </g>
      ) : film === 1 ? (
        <g>
          {Array.from({ length: 22 }, (_, i) => (
            <ellipse
              key={i}
              rx="82"
              ry="156"
              cx="200"
              cy="238"
              transform={'rotate(' + i * 8 + ' 200 238)'}
              stroke={ink}
              strokeWidth="3.2"
              fill="none"
            />
          ))}
        </g>
      ) : film === 2 ? (
        <g>
          {Array.from({ length: 18 }, (_, i) => (
            <ellipse
              key={i}
              cx="200"
              cy="140"
              rx="25"
              ry="85"
              transform={'rotate(' + 20 * i + ' 200 240)'}
            />
          ))}
          <circle cx="200" cy="240" r="54" fill={paper} />
        </g>
      ) : film === 3 ? (
        <g>
          {Array.from({ length: 18 }, (_, i) => (
            <rect
              key={i}
              x={20 + i * 9}
              y={58 + i * 9}
              width={360 - i * 18}
              height={360 - i * 18}
              transform={'rotate(' + i * 5 + ' 200 238)'}
              fill={i % 2 ? paper : ink}
            />
          ))}
        </g>
      ) : film === 4 ? (
        <g>
          <circle cx="201" cy="192" r="112" />
          <path d="M0 344 197 258H205L400 344V408L204 262H198L0 408Z" />
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={'M0 ' + (215 + i * 11) + 'H400'} stroke={paper} strokeWidth={i + 1} />
          ))}
        </g>
      ) : (
        <g>
          {Array.from({ length: 14 }, (_, i) => (
            <path
              key={i}
              fill="none"
              stroke={ink}
              strokeWidth="12"
              d={'M-30 ' + (185 + i * 16) + 'q65 0 115 -50t100 0t100 0t145 0'}
            />
          ))}
        </g>
      )}
      {!mini && (
        <g fontFamily="Helvetica Neue, Arial, sans-serif" fontWeight="800">
          <text x="18" y="39" fontSize="28" letterSpacing="-1.5">
            KINO✳
          </text>
          <text x="380" y="37" textAnchor="end" fontSize="16">
            MAY 21—23 　/　27
          </text>
          <text x="18" y="460" fontSize="44" letterSpacing="-3">
            0{film + 1}
          </text>
          <text x="380" y="456" textAnchor="end" fontSize="12" letterSpacing="2">
            SHORT FILMS　✳
          </text>
        </g>
      )}
    </svg>
  )
}
