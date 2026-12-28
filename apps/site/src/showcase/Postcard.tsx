import type { SignatureStroke } from 'luma-kit-react'
import { linesForCard } from './postcardExport'

export const destinations = [
  { code: '01', label: ['海滨小镇', 'Bay town'], ink: '#113856', paper: '#9ad8d1', name: 'Porto' },
  { code: '02', label: ['高山湖泊', 'Alpine lake'], ink: '#194342', paper: '#e8c970', name: 'Lago' },
  { code: '03', label: ['沙漠公路', 'Desert road'], ink: '#713123', paper: '#f49872', name: 'Mesa' },
] as const

function Town() {
  return (
    <>
      <path fill="#f7eabc" d="M0 27 92 41 176 48 86 51 0 46ZM500 72 670 58 750 66 800 53V81Z" />
      <circle cx="311" cy="138" r="98" fill="#ffeea2" />
      <path
        fill="#4383a4"
        d="M0 233 115 258 187 244 225 264 308 241 416 248 546 169 638 151 800 94V450H0Z"
      />
      <path d="M0 267H800V450H0Z" fill="#007380" />
      {Array.from({ length: 60 }, (_, i) => (
        <path
          key={i}
          d={
            'M' +
            (((i * 1123) % 600) - 84) +
            ' ' +
            (269 + ((i * 467) % 162)) +
            'h' +
            (((i * 67) % 70) + 6)
          }
          stroke={i % 3 ? '#7cd7bd' : '#fff6c6'}
          strokeWidth="3"
          opacity={i % 3 ? 0.58 : 0.9}
        />
      ))}
      <path fill="#1d4760" d="M394 321Q415 277 473 266T556 192L800 38V430H386L483 385 517 355Z" />
      {Array.from({ length: 28 }, (_, i) => {
        const x = 445 + (17 - (i % 6)) * 67 - 806 + Math.floor(i / 6) * 21,
          y = 91 + (x > 747 ? 0 : Math.round((747 - x) * 0.32)) + Math.floor(i / 6) * 43
        const wall = ['#ffdf9b', '#ea8157', '#fff4cc', '#ffaa4c', '#e88066'][i % 5]
        return (
          <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
            <path fill={wall} d="M0 0H64V86H0Z" />
            <path fill="#b6543f" d="M42 0H68V87H42Z" />
            <path fill="#cf4b33" d="M-5 1 8 -16H52L73 1Z" />
            <path fill="#943b2f" d="M53 -16 72 1H40Z" />
            <path
              fill="#284655"
              d="M7 13h8v14H7ZM25 13h8v14h-8ZM8 40h8v16H8ZM26 40h8v16h-8ZM50 9h6v12h-6Z"
            />
          </g>
        )
      })}
      <path
        fill="#174953"
        d="M185 385 195 343 245 306 237 367ZM337 430 392 353 467 356 569 323 653 345 772 298 800 318V430Z"
      />
      <path fill="#fff4c7" d="M179 380 243 297 234 370ZM251 313 282 391 246 374Z" />
      <path fill="#aa3d30" d="M174 391H282L266 406H192Z" />
      <path
        fill="#103445"
        d="M0 430V90Q20 50 40 142T72 245Q113 204 140 273L111 334Q159 312 171 359L143 407 190 430Z"
      />
      <path fill="#277260" d="M0 301Q22 219 43 201L48 275 97 240 82 312 136 282 113 362 0 395Z" />
      {Array.from({ length: 28 }, (_, i) => (
        <circle
          key={i}
          fill={i % 2 ? '#fa6a4a' : '#ffa24e'}
          cx={(i * 47) % 137}
          cy={338 + ((i * 53) % 111)}
          r={(i % 8) + 5}
        />
      ))}
    </>
  )
}
function Lake() {
  return (
    <>
      <circle cx="495" cy="134" r="105" fill="#fff0b9" />
      <path
        fill="#24676d"
        d="M0 217 151 129 192 136 323 31 358 80 372 72 511 203 567 162 631 196 738 111 800 111V430H0Z"
      />
      <path
        fill="#fff9e2"
        d="M151 129 192 136 323 31 358 80 372 72 444 139 370 105 415 161 291 86 257 130 232 121 180 150ZM641 180 736 111 706 159Z"
      />
      <path
        fill="#66aaa0"
        d="M0 217 156 136 109 192 180 150 231 121 258 130 292 84 323 31 286 187 258 163 228 227 160 199 149 217Z"
      />
      <path fill="#068b90" d="M0 222H800V430H0Z" />
      {Array.from({ length: 22 }, (_, i) => (
        <path
          key={i}
          d={'M' + ((i * 313) % 679) + ' ' + (227 + ((i * 113) % 154)) + 'h' + (i % 2 ? 122 : 67)}
          stroke={i % 2 ? '#8bd6b5' : '#035969'}
          strokeWidth="4"
        />
      ))}
      <path
        fill="#123c38"
        d="M0 187 306 258 0 305ZM800 148 546 227 494 247H800ZM0 380 203 391 448 377 800 285V430H0Z"
      />
      {Array.from({ length: 33 }, (_, i) => (
        <path
          key={i}
          d="M0 -110 -26 -30 -14 -36 -34 0H34L17 -36 25 -31Z"
          transform={
            'translate(' +
            (i % 2 ? i * 6 : 813 - i * 6) +
            ' ' +
            (i % 2 ? 236 + (i % 7) * 5 : 372 + (i % 5) * 14) +
            ') scale(' +
            ((i % 6) * 0.19 + 0.5) +
            ')'
          }
          fill={i % 3 ? '#183f33' : '#406843'}
        />
      ))}
      <path fill="#ff8d39" d="M354 304Q431 318 526 302L499 331H380Z" />
      <path fill="#9c3d2b" d="M354 304Q421 286 526 302Q435 317 354 304Z" />
      <path stroke="#f2bf61" strokeWidth="6" d="M388 289 496 342" />
    </>
  )
}
function Mesa() {
  return (
    <>
      <circle cx="538" cy="134" r="98" fill="#ffe3a0" />
      <path
        fill="#dc5d38"
        d="M0 174 85 120 157 122 228 171 295 171 378 228 444 164 489 163 511 182 587 147 623 149 681 108 800 137V430H0Z"
      />
      <path
        fill="#9c3630"
        d="M0 143 39 135 57 82 81 80 93 52 150 53 158 78 182 78 196 157 261 203 800 211V430H0Z"
      />
      <path
        fill="#f48148"
        d="M44 138 68 101 81 80 94 135 117 52 150 53 158 78 178 79 175 161 207 174 142 158 118 112 99 159Z"
      />
      <path fill="#663031" d="M800 62 747 83 724 173 677 199 596 217 800 252Z" />
      <path fill="#f69e51" d="M0 229 Q406 201 800 234V430H0Z" />
      <path fill="#3a3441" d="M140 430Q530 364 455 322T402 215H435Q381 263 524 292T675 430Z" />
      <path
        fill="none"
        stroke="#fff3a8"
        strokeWidth="7"
        strokeDasharray="34 21"
        d="M373 430Q603 354 497 310T417 213"
      />
      {[
        [84, 418, 1.3],
        [197, 330, 0.77],
        [575, 269, 0.34],
        [673, 368, 1.1],
        [282, 266, 0.29],
      ].map(([x, y, z], i) => (
        <path
          key={i}
          d="M-11 0V-73Q-53 -73 -53 -103V-138Q-44 -148 -36 -138V-105Q-36 -91 -11 -92V-186Q0 -205 11 -186V-128Q35 -128 35 -145V-161Q43 -170 51 -161V-141Q51 -105 11 -107V0Z"
          fill="#1f5243"
          transform={'translate(' + x + ' ' + y + ') scale(' + z + ')'}
        />
      ))}
      <path fill="#6b3832" d="M0 411 57 387 108 404 123 392 211 430H0ZM800 361 712 391 692 430H800Z" />
    </>
  )
}

export function Print({ index }: { index: number }) {
  const item = destinations[index]
  return (
    <svg
      viewBox="0 0 800 430"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <path fill={item.paper} d="M0 0H800V430H0Z" />
      {index === 0 ? <Town /> : index === 1 ? <Lake /> : <Mesa />}
      <g stroke={item.ink} strokeWidth="4" fill="none" strokeLinecap="round">
        <path d="M192 82q16 -2 22 8 9 -14 26 -15M243 50q12 0 17 5 9 -13 20 -10M129 66q8 0 13 5 8 -10 18 -8" />
      </g>
    </svg>
  )
}
type Message = {
  index: number
  message: string
  to: string
  strokes: readonly SignatureStroke[]
  stamped: boolean
}
export function Postcard({ index, message, to, strokes, stamped }: Message) {
  const item = destinations[index]
  return (
    <svg
      viewBox="0 0 860 762"
      xmlns="http://www.w3.org/2000/svg"
      width="860"
      height="762"
      aria-hidden="true"
    >
      <rect width="860" height="762" fill="#fff9e8" />
      <g transform="translate(30 30)">
        <svg width="800" height="430">
          <Print index={index} />
        </svg>
      </g>
      <text
        x={index === 0 ? 584 : 57}
        y="427"
        fill="white"
        fontFamily="Georgia, serif"
        fontSize="76"
        fontStyle="italic"
      >
        {item.name}
      </text>
      <text
        x="43"
        y="510"
        fontSize="22"
        fill="#c84433"
        fontFamily="Georgia,serif"
        fontWeight="bold"
        letterSpacing="2"
      >
        TO　{to}
      </text>
      {linesForCard(message)
        .slice(0, 4)
        .map((line, i) => (
          <text
            key={i}
            x="43"
            y={559 + i * 41}
            fontFamily="Georgia,serif"
            fontSize="27"
            fill="#133d62"
            xmlSpace="preserve"
          >
            {line}
          </text>
        ))}
      <g
        transform="translate(521 644) scale(.91 .87)"
        stroke="#133d62"
        fill="none"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {strokes.map((stroke, i) => (
          <path key={i} d={stroke.length ? 'M' + stroke.join(' L') + ' l.01 0' : ''} />
        ))}
      </g>
      <path d="M521 731H810" stroke="#52627a" strokeDasharray="7 5" />
      {stamped && (
        <g transform="translate(740 542) rotate(-14)" fill="#b53229" stroke="#b53229" opacity=".88">
          <circle r="62" strokeWidth="3" fill="none" />
          <circle r="55" strokeWidth="1.5" fill="none" />
          <path d="M-59 -18H59M-59 18H59" strokeWidth="3" />
          <g fontFamily="Georgia,serif" textAnchor="middle" stroke="none">
            <text y="8" fontWeight="bold" fontSize="23" letterSpacing="3">
              POSTA
            </text>
            <text y="-28" fontSize="14">
              AIR MAIL
            </text>
            <text y="43" fontSize="18">
              N° {item.code}
            </text>
          </g>
        </g>
      )}
    </svg>
  )
}
