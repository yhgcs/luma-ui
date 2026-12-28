import { memo } from 'react'
import { elevation, relief } from './trails'

// Join crossings along shared cell edges. A low rim outside the viewport closes the
// outlines so the same paths can be filled as stepped bands and stroked as isolines.
function contours() {
  const w = 122,
    h = 84,
    cols = w + 3,
    rows = h + 3
  const data = Array.from({ length: cols * rows }, (_, i) => {
    const x = (i % cols) - 1,
      y = Math.floor(i / cols) - 1
    return x < 0 || x > w || y < 0 || y > h ? -1 : relief((x * 100) / w, (y * 100) / h)
  })
  return Array.from({ length: 32 }, (_, index) => {
    const level = index * 0.04
    const edges = new Map<number, number[]>()
    const coords = new Map<number, string>()
    function knot(i: number, across: number) {
      const v = i * 2 + Number(across !== 1)
      if (!coords.has(v)) {
        const t = (level - data[i]) / (data[i + across] - data[i])
        const x = (i % cols) - 1 + (across === 1 ? t : 0),
          y = Math.floor(i / cols) - 1 + (across === 1 ? 0 : t)
        coords.set(v, ((x * 1000) / w).toFixed(1) + ',' + ((y * 690) / h).toFixed(1))
      }
      return v
    }
    function link(a: number, b: number) {
      edges.set(a, [...(edges.get(a) ?? []), b])
      edges.set(b, [...(edges.get(b) ?? []), a])
    }
    for (let y = 0; y < rows - 1; y++)
      for (let x = 0; x < cols - 1; x++) {
        const i = y * cols + x
        const a = data[i] >= level,
          b = data[i + 1] >= level,
          c = data[i + 1 + cols] >= level,
          d = data[i + cols] >= level
        if (a === b && a === c && a === d) continue
        const hits: number[] = []
        if (a !== b) hits.push(knot(i, 1))
        if (b !== c) hits.push(knot(i + 1, cols))
        if (d !== c) hits.push(knot(i + cols, 1))
        if (a !== d) hits.push(knot(i, cols))
        link(hits[0], hits[1])
        if (hits.length === 4) link(hits[2], hits[3])
      }
    let path = ''
    for (const origin of edges.keys()) {
      const ring: string[] = []
      let v: number | undefined = origin
      while (v !== undefined) {
        ring.push(coords.get(v)!)
        const next: number | undefined = edges.get(v)?.find((k) => edges.has(k))
        edges.delete(v)
        v = next
      }
      if (ring.length > 2) path += 'M' + ring.join(' ') + 'Z'
    }
    return path
  })
}

let paths: string[] | undefined
const color: Record<number, string> = {
  0: '#e8e7c9',
  2: '#cbd9b0',
  4: '#b7cca1',
  7: '#c8d6ad',
  10: '#d4d9b6',
  13: '#e4e2be',
  16: '#f2e8cc',
  19: '#f6e5c7',
  22: '#ebd2ab',
  25: '#efdabb',
  28: '#fff2d5',
}
const summit = [
  [55, 14],
  [11, 12],
  [86, 76],
  [18, 90],
  [94, 5],
]
export const Terrain = memo(function Terrain() {
  paths ??= contours()
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1000 690"
      width="100%"
      height="100%"
      style={{ display: 'block', background: '#80bbcc' }}
    >
      {paths.map(
        (d, i) =>
          d && (
            <path
              key={i}
              d={d}
              fill={color[i] ?? 'none'}
              fillRule="evenodd"
              stroke={i === 0 ? '#3b94a4' : i >= 14 ? '#a57850' : '#5b7952'}
              strokeOpacity={i % 5 === 0 ? 0.64 : 0.45}
              strokeWidth={i % 5 === 0 ? 1.35 : 0.85}
            />
          ),
      )}
      <g stroke="#3c583f" strokeOpacity=".23" strokeWidth=".95" strokeDasharray="4 6">
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d={`M${i * 100 + 50} 0v690M0 ${i * 100 + 45}h1000`} />
        ))}
      </g>
      {summit.map(([x, y]) => (
        <g key={x} transform={`translate(${x * 10} ${y * 6.9})`}>
          <path d="M-7 0L0 -13L7 0Z" fill="#474b37" stroke="#fff8dd" strokeWidth="1.6" />
          <text
            x="0"
            y="20"
            fontSize="17"
            fontFamily="ui-monospace,monospace"
            fontWeight="bold"
            textAnchor="middle"
            fill="#394430"
            stroke="#fff6d5"
            strokeWidth="4"
            paintOrder="stroke"
          >
            {elevation(x, y)}
          </text>
        </g>
      ))}
      <g fill="#5d7d56" opacity=".67">
        {Array.from({ length: 280 }, (_, i) => {
          const x = (i * 71.43 + 6) % 100,
            y = (i * 35.87 + i * i * 0.81) % 100,
            v = relief(x, y)
          if (v < 0.11 || v > 0.32) return null
          return (
            <path
              key={i}
              transform={`translate(${x * 10} ${y * 6.9})`}
              d="M-5 0L-2 -5H-4L0 -12L4 -5H2L5 0H1V3H-1V0Z"
            />
          )
        })}
      </g>
    </svg>
  )
})
