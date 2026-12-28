import { useId } from 'react'

// Reuse small shapes to draw the train, viaduct and tree line at any size.
export function Panorama({ time = 2, station = 3 }: { time?: number; station?: number }) {
  const id = 'al' + useId().replace(/\W/g, '')
  const link = (name: string) => '#' + id + name
  const paint = (name: string) => 'url(' + link(name) + ')'
  const dusk = time >= 5
  const day = time >= 1 && time < 5
  const sky = day ? '#92c8da' : dusk ? '#b2adc9' : '#eab4a0'
  const horizon = day ? '#e0eff0' : '#ffdbac'
  const sunX = 960 + time * 61
  return (
    <svg
      className="al-panorama"
      viewBox="0 0 1440 362"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id + 'sky'} x2="0" y2="1">
          <stop stopColor={sky} />
          <stop offset=".69" stopColor={horizon} />
        </linearGradient>
        <linearGradient id={id + 'rock'} x2=".18" y2="1">
          <stop stopColor="#6a94a9" />
          <stop offset="1" stopColor="#cddee0" />
        </linearGradient>
        <linearGradient id={id + 'ridge'} x2=".08" y2="1">
          <stop stopColor="#365e76" />
          <stop offset="1" stopColor="#8db5bb" />
        </linearGradient>
        <linearGradient id={id + 'ice'} x2=".7" y2="1">
          <stop stopColor="#fffefa" />
          <stop offset="1" stopColor="#d4e4eb" />
        </linearGradient>
        <linearGradient id={id + 'veil'}>
          <stop stopColor={horizon} />
          <stop offset=".27" stopColor={horizon} stopOpacity=".95" />
          <stop offset=".48" stopColor={horizon} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id + 'lake'} x2=".3" y2="1">
          <stop stopColor="#8bbdc1" />
          <stop offset="1" stopColor="#367984" />
        </linearGradient>
        <linearGradient id={id + 'bridge'} x2="0" y2="1">
          <stop stopColor="#bb9a79" />
          <stop offset="1" stopColor="#785d50" />
        </linearGradient>
        <linearGradient id={id + 'paint'} x2="0" y2="1">
          <stop stopColor="#ff6148" />
          <stop offset=".18" stopColor="#f52c1c" />
          <stop offset="1" stopColor="#b8120c" />
        </linearGradient>
        <path
          id={id + 'tree'}
          d="M0 0L-4 -1L-2 -5L-7 -3L-3 -12L-6 -11L-2 -21L-4 -20L0 -31L4 -19L2 -20L6 -10L4 -11L8 -3L3 -5L5 0Z"
        />
        <g id={id + 'span'}>
          <path d="M0 0H164V170H152V86A70 70 0 0 0 12 86V170H0Z" fill="#4f4948" />
          <path
            d="M0 0H164V170H147V86A65 65 0 0 0 17 86V170H0Z"
            fill="#5e514b"
            transform="translate(11 0)"
          />
          <path d="M0 0H164V170H151V86A69 69 0 0 0 13 86V170H0Z" fill={paint('bridge')} />
          <path
            d="M6 160V86A76 76 0 0 1 158 86V160"
            fill="none"
            stroke="#e2c6a5"
            strokeWidth="9"
            strokeDasharray="8 1.5"
            opacity=".68"
          />
          <path d="M13 170V86A69 69 0 0 1 151 86V170" fill="none" stroke="#765741" strokeWidth="1.5" />
        </g>
        <g id={id + 'car'}>
          <rect x="3" width="156" height="34" rx="6" fill="#213040" />
          <rect x="0" y="1" width="158" height="30" rx="4" fill={paint('paint')} />
          <path d="M1 6H157M0 25H158" stroke="#fff7dd" strokeWidth="2" />
          <rect x="12" y="8" width="131" height="14" rx="2" fill="#162d43" />
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} fill={day ? '#5c8191' : '#ffd59e'} d={`M${14 + i * 16} 9h14v11h-14Z`} />
          ))}
          <path d="M7 4H150" stroke="#ff9277" />
          <path d="M154 7V28H146V7Z" fill="#fff4da" />
          <path d="M13 8L35 8L23 21H13ZM81 8H127L114 21H68Z" fill="white" opacity=".21" />
        </g>
      </defs>
      <path fill={paint('sky')} d="M0 0H1440V362H0Z" />
      <circle cx={sunX} cy={day ? 68 : 101} r={day ? 44 : 69} fill={day ? '#fffce8' : '#ffedbe'} />
      <g fill="#fff" opacity=".55">
        <path d="M275 89L463 64L558 74L625 69L766 84Z" />
        <path d="M441 109L636 98L719 112Z" />
        <path d="M1058 100L1254 79L1322 87L1440 74V102Z" />
      </g>
      <g style={{ transform: 'translateX(' + (station - 2) * 13 + 'px)' }}>
        <path
          d="M-60 172L108 101L150 113L217 59L303 147L414 121L443 139L520 88L553 108L589 96L672 138L718 84L793 132L890 70L1002 106L1047 86L1086 111L1164 62L1294 151L1354 78L1500 123V320H-60Z"
          fill={paint('rock')}
        />
        <path
          d="M409 231L552 136L593 148L641 108L671 123L720 65L749 82L813 19L864 62L901 65L1002 165L1065 117L1110 137L1191 50L1254 126L1359 77L1490 149V268H409Z"
          fill={paint('ice')}
        />
        <path
          d="M641 108L671 123L657 124L684 168L637 121L604 151Z M707 116L750 81L795 38L762 93L752 94L725 141L717 129L675 159Z M813 19L866 64L903 67L1002 165L946 151L932 131L943 172L899 139L891 90L878 104L863 75L824 59L849 123L807 62L783 79Z M1190 51L1254 126L1359 77L1348 102L1236 167L1191 81L1171 91Z"
          fill="#7195a7"
        />
        <path
          d="M403 223L553 131L628 181L667 140L708 165L800 71L786 114L806 102L792 154L849 123L889 165L908 144L967 168L1008 146L1045 165L1110 137L1190 88L1176 124L1241 150L1320 112L1440 70V284H403Z"
          fill={paint('ridge')}
        />
        <path
          d="M480 238L599 160L652 203L768 149L849 211L932 165L1074 199L1212 121L1340 156L1530 92V272H480Z"
          fill="#548797"
        />
        <path d="M356 256L590 191L745 254L840 207L984 246L1259 161L1480 212V298H356Z" fill="#2f6770" />
      </g>
      <path d="M0 253Q576 238 1440 246V362H0Z" fill={paint('lake')} />
      {Array.from({ length: 34 }, (_, i) => (
        <path
          key={i}
          d={`M${230 + ((i * 157) % 1190)} ${254 + ((i * 43) % 108)}h${16 + ((i * 51) % 108)}`}
          stroke="#cde4da"
          opacity=".54"
        />
      ))}
      <g transform="translate(0 230)">
        {Array.from({ length: 9 }, (_, i) => (
          <use href={link('span')} key={i} x={246 + i * 164} />
        ))}
        <path d="M205 -6H1440V5H205Z" fill="#525355" />
        <path d="M264 1H1440" stroke="#e6dfcc" strokeWidth="4" />
        {Array.from({ length: 60 }, (_, i) => (
          <path key={i} d={`M${257 + i * 20} -15v11`} stroke="#41353b" strokeWidth="1.7" />
        ))}
        <path d="M266 -14H1440" stroke="#454247" strokeWidth="1.4" />
      </g>
      <g key={time + '-' + station} className="al-train">
        <g transform={'translate(' + (573 + station * 27) + ' 190)'}>
          {[0, 1, 2].map((n) => (
            <use key={n} href={link('car')} x={n * 161} />
          ))}
          <path d="M480 0H598Q617 0 634 22L631 31H480Z" fill={paint('paint')} />
          <path d="M480 31H631L622 34H480ZM592 2H606Q622 6 631 19H609Z" fill="#1b2c37" />
          <path d="M486 6H588M485 25H625" stroke="#fff2d5" strokeWidth="2" />
          <rect x="494" y="9" width="87" height="12" fill="#21394f" />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${495 + i * 17} 10h14v10h-14Z`} fill={day ? '#76919c' : '#ffd19b'} />
          ))}
          <ellipse cx="630" cy="22" rx="4" ry="2" fill="#fff3c1" />
          <path d="M203 0L217 -12H192L203 0M190 -13H222" fill="none" stroke="#344253" strokeWidth="2" />
        </g>
      </g>
      <path d="M0 159L294 153L445 219L542 229L760 362H0Z" fill="#245562" />
      <path d="M1087 362L1244 301L1340 237L1440 191V362Z" fill="#1c4e51" />
      {Array.from({ length: 106 }, (_, i) => {
        const side = i >= 53
        const x = side ? 1120 + ((i * 47) % 340) : 214 + ((i * 41) % 487)
        const y = side
          ? 373 - (x - 1120) * 0.49 + Math.sin(i) * 10
          : 225 + (x - 494) * 0.59 + Math.cos(i * 3) * 13
        return (
          <use
            key={i}
            href={link('tree')}
            transform={`translate(${x} ${y}) scale(${0.71 + ((i * 27) % 100) / 46})`}
            fill={i % 3 ? '#153e47' : '#27545a'}
          />
        )
      })}
      <path d="M0 176L294 234L535 315L775 362H0ZM1078 362L1373 287L1440 262V362Z" fill="#112f37" />
      <path d="M0 0H1440V362H0Z" fill={paint('veil')} />
    </svg>
  )
}
