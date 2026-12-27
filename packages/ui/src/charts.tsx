import { useEffect, useRef, useLayoutEffect, useState, useId } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { cx, clamp, useValue } from './internal.js'
import { percent, reduced } from './physics.js'
import { useDrag, scaleFor } from './gestures.js'

const useDisplayEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

// The strip holds three runs of 0–9. WebKit rounds each line box to CSS pixels, so an
// em-based offset can accumulate more than half a digit of drift at fractional font sizes.
function digitPosition(value: number) {
  return 'translateY(' + (-100 * (value + 10)) / 30 + '%)'
}

function Digit({ digit, direction, duration }: { digit: number; direction: number; duration: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const last = useRef(digit)
  useDisplayEffect(() => {
    const old = last.current
    last.current = digit
    if (old === digit || duration === 0 || reduced()) return
    const start = old + (direction > 0 && old > digit ? -10 : direction < 0 && old < digit ? 10 : 0)
    const roll = ref.current?.animate?.(
      [{ transform: digitPosition(start) }, { transform: digitPosition(digit) }],
      { duration, easing: 'cubic-bezier(.17,.82,.2,1)' },
    )
    return () => roll?.cancel()
  }, [digit, duration])
  return (
    <span className="lu-digit">
      <span ref={ref} style={{ transform: digitPosition(digit) }} />
    </span>
  )
}

export interface RollingNumberProps {
  value: number
  decimals?: number
  minDigits?: number
  group?: boolean
  locale?: string
  duration?: number
  className?: string
}
export function RollingNumber({
  value,
  decimals = 0,
  minDigits = 1,
  group = true,
  locale = 'zh-CN',
  duration = 470,
  className,
}: RollingNumberProps) {
  const precision = Math.floor(clamp(decimals, 0, 12))
  const n = Number.isFinite(value) ? value : 0
  const previous = useRef(n)
  const direction = Math.sign(n - previous.current)
  useDisplayEffect(() => {
    previous.current = n
  }, [n])
  const formatted = new Intl.NumberFormat(locale, {
    minimumIntegerDigits: clamp(Math.floor(minDigits), 1, 21),
    numberingSystem: 'latn',
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
    useGrouping: group,
  }).format(n)
  return (
    <span className={cx('lu-number', className)}>
      <span className="lu-sr">{formatted}</span>
      <span aria-hidden="true" dir="ltr">
        {Array.from(formatted, (digit, index) =>
          /[0-9]/.test(digit) ? (
            <Digit
              digit={Number(digit)}
              direction={direction}
              duration={clamp(duration, 0, 3000)}
              key={formatted.length - index}
            />
          ) : (
            <span key={'sep-' + (formatted.length - index)}>{digit}</span>
          ),
        )}
      </span>
    </span>
  )
}

export type Ring = { label: string; value: number; max?: number; color: string; endColor?: string }
export interface ActivityRingsProps {
  rings: readonly Ring[]
  size?: number
  thickness?: number
  label: string
  children?: ReactNode
  className?: string
}
export function ActivityRings({
  rings,
  size = 192,
  thickness = 16,
  label,
  children,
  className,
}: ActivityRingsProps) {
  const id = useId().replace(/:/g, '')
  const pitch = Math.min(92 / Math.max(1, rings.length), clamp(thickness, 2, 44) + 4)
  const stroke = Math.max(0.3, pitch - Math.min(pitch * 0.24, 4))
  const summary = rings.map((r) => r.label + ' ' + r.value + ' / ' + (r.max ?? 100)).join('，')
  return (
    <div className={cx('lu-rings', className)} style={{ width: clamp(size, 56, 720) }}>
      <svg role="img" aria-label={label + '，' + summary} viewBox="0 0 200 200" fill="none">
        {rings.map(({ value, max = 100, color, endColor = color }, i) => {
          const r = 98 - stroke / 2 - i * pitch
          const ratio = max > 0 ? percent(value / max) : 0
          const key = 'lu-ring-' + id + '-' + i
          return (
            <g key={i} strokeWidth={stroke} transform="rotate(-90 100 100)">
              <defs>
                <linearGradient id={key} x1="0%" y1="100%" x2="96%" y2="0%">
                  <stop stopColor={color} />
                  <stop offset="1" stopColor={endColor} />
                </linearGradient>
              </defs>
              <circle cx="100" cy="100" r={r} stroke={color} opacity=".14" />
              <circle
                className="lu-arc"
                cx="100"
                cy="100"
                r={r}
                stroke={'url(#' + key + ')'}
                pathLength="100"
                strokeLinecap="round"
                strokeDasharray="100"
                strokeDashoffset={100 - ratio * 100}
                opacity={ratio > 0 ? 1 : 0}
                style={{ animationDelay: i * 64 + 'ms' }}
              />
            </g>
          )
        })}
      </svg>
      {children && <div className="lu-rings-core">{children}</div>}
    </div>
  )
}

export interface DataPoint {
  label: string
  value: number
}
interface InteractiveData {
  label: string
  data: readonly DataPoint[]
  color?: string
  index?: number
  defaultIndex?: number
  onIndexChange?: (next: number) => void
  formatValue?: (n: number) => string
  className?: string
}

// Sample the visible curve on the new horizontal grid when the number of points changes.
function resample(values: number[], count: number) {
  if (values.length === count || !values.length || !count) return values
  return Array.from({ length: count }, (_, i) => {
    const pos = (values.length - 1) * (count === 1 ? 0.5 : i / (count - 1))
    const left = Math.floor(pos)
    const t = pos - left
    return values[left] * (1 - t) + values[Math.ceil(pos)] * t
  })
}
// A new dataset continues from the last displayed frame, even during an unfinished transition.
function useCurve(values: number[]) {
  const target = values.join(',')
  const [current, set] = useState(values)
  const last = useRef(values)
  useDisplayEffect(() => {
    const from = resample(last.current, values.length)
    const paint = (frame: number[]) => {
      last.current = frame
      set(frame)
    }
    if (!values.length || !from.length || reduced() || typeof requestAnimationFrame === 'undefined') {
      paint(values)
      return
    }
    if (from !== last.current) paint(from)
    if (from.every((v, i) => v === values[i])) return
    const begin = performance.now()
    let handle = 0
    function tick(now: number) {
      const t = percent((now - begin) / 480)
      if (t >= 1 || reduced()) {
        paint(values)
        return
      }
      paint(values.map((v, i) => v + (from[i] - v) * Math.pow(1 - t, 4)))
      handle = requestAnimationFrame(tick)
    }
    handle = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(handle)
  }, [target])
  return current.length === values.length ? current : values
}

export interface TrendChartProps extends InteractiveData {
  height?: number
  area?: boolean
}
export function TrendChart({
  label,
  data,
  color,
  height = 154,
  area = true,
  index,
  defaultIndex,
  onIndexChange,
  formatValue = String,
  className,
}: TrendChartProps) {
  const id = 'lu-trend-' + useId().replace(/:/g, '')
  const end = Math.max(data.length - 1, 0)
  const [value, change] = useValue(index, defaultIndex ?? end, onIndexChange)
  const chosen = clamp(Math.round(value), 0, end)
  const [hover, over] = useState<number>()
  const active = clamp(hover ?? chosen, 0, end)
  const raw = data.map((p) => (Number.isFinite(p.value) ? p.value : 0))
  const min = Math.min(...raw, 0)
  const span = Math.max(...raw, 0) - min || 1
  const ys = useCurve(raw.map((n) => 91 - ((n - min) / span) * 78))
  const xs = ys.map((_, i) => (end ? (i / end) * 400 : 200))
  const line = ys
    .map((y, i) => {
      if (i === 0) return 'M' + xs[i] + ' ' + y
      const mid = (xs[i] + xs[i - 1]) / 2
      return 'C' + mid + ' ' + ys[i - 1] + ' ' + mid + ' ' + y + ' ' + xs[i] + ' ' + y
    })
    .join(' ')
  const scale = scaleFor({ max: end })
  const drag = useDrag(!end, (el, x, _y, first) => {
    if (first) el.focus({ preventScroll: true })
    const next = scale.toValue(x)
    over(next)
    if (next !== chosen) change(next)
  })
  if (!data.length) return <span className={className}>{label} · —</span>
  const point = data[active]
  const description = data[chosen].label + ' ' + formatValue(data[chosen].value)
  return (
    <div className={cx('lu-trend', className)} style={{ '--lu-chart': color } as CSSProperties}>
      <div className="lu-trend-caption">
        <span>{point.label}</span>
        <strong>{formatValue(point.value)}</strong>
      </div>
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={end}
        aria-valuenow={chosen}
        aria-valuetext={description}
        className="lu-trend-plot"
        style={
          {
            height: clamp(height, 56, 480),
            '--lu-at': xs[active] / 4 + '%',
            '--lu-y': ys[active] + '%',
          } as CSSProperties
        }
        {...drag}
        onPointerMove={(e) => {
          drag.onPointerMove(e)
          if (e.pointerType === 'touch') return
          const box = e.currentTarget.getBoundingClientRect()
          over(scale.toValue((e.clientX - box.left) / box.width))
        }}
        onPointerLeave={() => over(undefined)}
        onKeyDown={(e) => {
          over(undefined)
          scale.key(e, chosen, change, false)
        }}
      >
        <svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={id} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop stopColor="currentColor" stopOpacity=".26" />
              <stop offset="1" stopOpacity=".015" stopColor="currentColor" />
            </linearGradient>
          </defs>
          {area && end > 0 && <path d={line + ' L400 100 L0 100Z'} fill={'url(#' + id + ')'} />}
          <path
            className="lu-curve"
            d={line}
            pathLength="1"
            stroke="currentColor"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            strokeWidth="3"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
        <span className="lu-crosshair" aria-hidden="true" />
      </div>
      <div className="lu-trend-ends" aria-hidden="true">
        <span>{data[0].label}</span>
        {end > 1 && <span>{data[Math.floor(end / 2)].label}</span>}
        {end > 0 && <span>{data[end].label}</span>}
      </div>
    </div>
  )
}

export interface HeatmapProps extends InteractiveData {
  rows?: number
  max?: number
}
export function Heatmap({
  label,
  data,
  rows = 7,
  max,
  color,
  index,
  defaultIndex,
  onIndexChange,
  formatValue = String,
  className,
}: HeatmapProps) {
  const height = Math.floor(clamp(rows, 1, 24))
  const end = Math.max(0, data.length - 1)
  const [value, set] = useValue(index, defaultIndex ?? end, onIndexChange)
  const selected = clamp(Math.round(value), 0, end)
  const grid = useRef<HTMLDivElement>(null)
  const peak = max !== undefined && max > 0 ? max : Math.max(1, ...data.map((p) => p.value))
  return (
    <div
      className={cx('lu-heatmap', className)}
      ref={grid}
      role="group"
      aria-label={label}
      style={
        {
          '--lu-chart': color,
          gridTemplateRows: 'repeat(' + height + ',auto)',
          gridTemplateColumns:
            'repeat(' + Math.max(1, Math.ceil(data.length / height)) + ',minmax(0,1fr))',
        } as CSSProperties
      }
    >
      {data.map(({ label: day, value: n }, i) => {
        const title = day + ' · ' + formatValue(n)
        return (
          <button
            type="button"
            key={i}
            className="lu-heat-cell"
            title={title}
            aria-label={title}
            aria-pressed={selected === i}
            tabIndex={selected === i ? 0 : -1}
            style={
              {
                '--lu-level': Math.ceil(percent(n / peak) * 5) * 20 + '%',
                animationDelay: Math.min(400, Math.floor(i / height) * 22) + 'ms',
              } as CSSProperties
            }
            onClick={() => set(i)}
            onKeyDown={(e) => {
              const rtl = getComputedStyle(e.currentTarget).direction === 'rtl'
              const next: Record<string, number> = {
                ArrowDown: i + 1,
                ArrowUp: i - 1,
                ArrowLeft: i + (rtl ? height : -height),
                ArrowRight: i + (rtl ? -height : height),
                Home: 0,
                End: end,
              }
              if (typeof next[e.key] !== 'number') return
              e.preventDefault()
              const to = clamp(next[e.key], 0, end)
              set(to)
              ;(grid.current?.children[to] as HTMLElement | undefined)?.focus()
            }}
          />
        )
      })}
    </div>
  )
}
