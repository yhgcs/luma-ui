import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useId,
  type ReactNode,
  type PointerEvent,
  type KeyboardEvent,
} from 'react'
import { clamp, cx, useValue } from './internal.js'
import { sliderAttributes, styleVars } from './precision.js'
import { scaleFor } from './gestures.js'
import { position, useDimensions, useTrack, wrap, type Contact } from './surface.js'
import { home, profile, route, viewport, zoomAt, type PathPoint, type Viewport } from './routes.js'
export type { PathPoint, Viewport } from './routes.js'

export interface PanZoomProps {
  label: string
  children: ReactNode
  value?: Viewport
  defaultValue?: Viewport
  onValueChange?: (viewport: Viewport) => void
  maxScale?: number
  controls?: boolean
  labels?: { zoomIn: string; zoomOut: string; reset: string }
  disabled?: boolean
  className?: string
}
interface Gesture {
  start: Viewport
  origin: Viewport
  center: PathPoint
  span: number
}
function metrics(points: Map<number, PathPoint>) {
  const [a, b = a] = points.values()
  return { center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, span: Math.hypot(a.x - b.x, a.y - b.y) }
}
const center = { x: 0, y: 0 }
export function PanZoom({
  label,
  children,
  value,
  defaultValue = home,
  onValueChange,
  maxScale = 4,
  controls = true,
  disabled,
  className,
  labels = { zoomIn: 'Zoom in', zoomOut: 'Zoom out', reset: 'Reset view' },
}: PanZoomProps) {
  const [state, set] = useValue(value, defaultValue, onValueChange)
  const max = clamp(maxScale, 1, 16)
  const view = viewport(state, max)
  const root = useRef<HTMLDivElement>(null)
  const pointers = useRef(new Map<number, PathPoint>())
  const session = useRef<Gesture | null>(null)
  const [drag, track] = useState(false)
  const percent = Math.round(view.scale * 100) + '%'
  function apply(next: Viewport) {
    if (disabled) return
    const v = viewport(next, max)
    if (v.x !== view.x || v.y !== view.y || v.scale !== view.scale) set(v)
  }
  const zoom = (scale: number) => apply(zoomAt(view, scale, center, max))
  function local(clientX: number, clientY: number) {
    const box = root.current!.getBoundingClientRect()
    return {
      x: ((clientX - box.left) / (box.width || 1)) * 100 - 50,
      y: ((clientY - box.top) / (box.height || 1)) * 100 - 50,
    }
  }
  function start(e: PointerEvent) {
    const points = pointers.current
    if (
      disabled ||
      e.button !== 0 ||
      points.size >= 2 ||
      (e.target as Element).closest('button,a,input,textarea,select,[role=slider],[data-no-pan]')
    )
      return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    points.set(e.pointerId, { x: e.clientX, y: e.clientY })
    session.current = { ...metrics(points), start: view, origin: session.current?.origin ?? view }
    track(true)
  }
  function move(e: PointerEvent) {
    const points = pointers.current,
      s = session.current
    if (!points.has(e.pointerId) || !s || disabled) return
    points.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const current = metrics(points)
    const a = local(s.center.x, s.center.y),
      b = local(current.center.x, current.center.y)
    const next = zoomAt(s.start, s.start.scale * (s.span > 0 ? current.span / s.span : 1), a, max)
    apply({ scale: next.scale, x: next.x + b.x - a.x, y: next.y + b.y - a.y })
  }
  function end(e: PointerEvent) {
    const points = pointers.current,
      s = session.current
    if (!s || !points.delete(e.pointerId)) return
    if (e.type !== 'pointerup') {
      points.clear()
      apply(s.origin)
    }
    if (points.size) {
      session.current = { ...metrics(points), start: view, origin: s.origin }
      return
    }
    track(false)
    session.current = null
  }
  function key(e: KeyboardEvent) {
    if (e.target !== e.currentTarget || disabled || e.ctrlKey || e.metaKey || e.altKey) return
    const step = e.shiftKey ? 25 : 7
    switch (e.key) {
      case '+':
      case '=':
        zoom(view.scale * 1.3)
        break
      case '-':
      case '_':
        zoom(view.scale / 1.3)
        break
      case 'Home':
      case '0':
        apply(home)
        break
      case 'ArrowLeft':
        apply({ ...view, x: view.x + step })
        break
      case 'ArrowRight':
        apply({ ...view, x: view.x - step })
        break
      case 'ArrowUp':
        apply({ ...view, y: view.y + step })
        break
      case 'ArrowDown':
        apply({ ...view, y: view.y - step })
        break
      default:
        return
    }
    e.preventDefault()
  }
  useEffect(() => {
    const el = root.current
    if (!el || disabled) return
    function wheel(e: WheelEvent) {
      if (!e.altKey || e.ctrlKey || e.metaKey) return
      e.preventDefault()
      apply(
        zoomAt(
          view,
          view.scale * Math.exp(-clamp(e.deltaY, -160, 160) * 0.004),
          local(e.clientX, e.clientY),
          max,
        ),
      )
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  })
  return (
    <div className={cx('lu-panzoom', className)}>
      <div
        className="lu-viewport"
        ref={root}
        tabIndex={disabled ? -1 : 0}
        role="group"
        aria-label={label + ' · ' + percent}
        aria-disabled={disabled}
        data-drag={drag}
        data-zoom={view.scale > 1}
        onKeyDown={key}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
        onDoubleClick={(e) => {
          if (
            !disabled &&
            !(e.target as Element).closest('button,a,input,textarea,select,[role=slider],[data-no-pan]')
          )
            apply(view.scale > 1 ? home : zoomAt(view, 2, local(e.clientX, e.clientY), max))
        }}
      >
        <div
          className="lu-zoom-content"
          style={{ transform: `translate(${view.x}%,${view.y}%) scale(${view.scale})` }}
        >
          {children}
        </div>
      </div>
      {controls && (
        <div className="lu-zoom-controls">
          <button
            type="button"
            aria-label={labels.zoomOut}
            disabled={disabled || view.scale <= 1}
            onClick={() => zoom(view.scale / 1.35)}
          >
            −
          </button>
          <button
            type="button"
            aria-label={labels.reset + ' · ' + percent}
            disabled={disabled}
            onClick={() => apply(home)}
          >
            {percent}
          </button>
          <button
            type="button"
            aria-label={labels.zoomIn}
            disabled={disabled || view.scale >= max}
            onClick={() => zoom(view.scale * 1.35)}
          >
            +
          </button>
        </div>
      )}
    </div>
  )
}

interface TraceProps {
  label: string
  value?: number
  defaultValue?: number
  onValueChange?: (percent: number) => void
  formatValue?: (percent: number) => string
  step?: number
  disabled?: boolean
  color?: string
  className?: string
}
function useTrace(
  { label, value, defaultValue = 0, step = 0.5, disabled, formatValue, onValueChange }: TraceProps,
  get: (e: Contact) => number,
) {
  const [current, set] = useValue(value, defaultValue, onValueChange)
  const props = { label, step, disabled, formatValue }
  const scale = scaleFor(props)
  const progress = clamp(current, 0, 100)
  function seek(e: Contact) {
    if (!disabled) set(scale.snap(get(e)))
  }
  const handlers = useTrack(
    !!disabled,
    (e) => {
      seek(e)
      return progress
    },
    (_, e) => seek(e),
    (start, cancel) => {
      if (cancel) set(start)
    },
  )
  return { progress, attrs: { ...sliderAttributes(props, progress, set), ...handlers } }
}

export interface PathProgressProps extends TraceProps {
  points: readonly PathPoint[]
  thickness?: number
  track?: string
}
export function PathProgress({
  points,
  thickness = 5,
  track = 'var(--lu-line)',
  color = 'var(--lu-accent)',
  className,
  ...props
}: PathProgressProps) {
  const root = useRef<HTMLDivElement>(null)
  const { width, height } = useDimensions(root)
  const w = width || 300,
    h = height || 160
  const path = useMemo(() => route(points, w, h), [points, w, h])
  const { progress, attrs } = useTrace(props, (e) => {
    const [x, y] = position(e)
    return path.nearest(x * w, y * h)
  })
  const size = clamp(thickness, 1, 26)
  const point = path.at(progress)
  return (
    <div className={cx('lu-trace', className)} ref={root} {...attrs}>
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${w} ${h}`}
        preserveAspectRatio="none"
        width="100%"
        height="100%"
      >
        <polyline points={path.points} stroke={track} strokeWidth={size} />
        {!!path.length && progress > 0 && (
          <polyline
            points={path.points}
            stroke={color}
            pathLength={100}
            strokeDasharray={progress + ' 100'}
            strokeWidth={size}
          />
        )}
        <polyline
          className="lu-route-hit"
          points={path.points}
          stroke="transparent"
          strokeWidth={Math.max(26, size + 16)}
        />
        <g transform={`translate(${point.x} ${point.y})`}>
          <circle r={size * 0.55 + 10} fill={color} opacity=".2" />
          <circle r={size * 0.55 + 5} fill={color} stroke="white" strokeWidth="2.5" />
          <circle r="14" fill="transparent" className="lu-route-dot" />
        </g>
      </svg>
    </div>
  )
}

export interface ElevationChartProps extends TraceProps {
  values: readonly number[]
  height?: number
  formatHeight?: (height: number) => string
}
const rounded = (n: number) => String(Math.round(n))
export function ElevationChart({
  values,
  height = 136,
  formatHeight = rounded,
  color = 'var(--lu-accent)',
  className,
  ...props
}: ElevationChartProps) {
  const id = 'lu-elevation-' + useId().replace(/:/g, '')
  const data = useMemo(() => profile(values), [values])
  const { progress, attrs } = useTrace(props, (e) => position(e)[0] * 100)
  const { y, height: level } = data.read(progress)
  const pts = data.points.map(({ x, y }) => x + ',' + y).join(' ')
  return (
    <div
      className={cx('lu-profile', className)}
      style={{ height: clamp(height, 66, 800), color }}
      {...attrs}
      aria-valuetext={
        props.formatValue?.(progress) ?? Math.round(progress) + '% · ' + formatHeight(level)
      }
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity=".36" />
            <stop offset="100%" stopColor={color} stopOpacity=".045" />
          </linearGradient>
        </defs>
        <polygon points={'0,100 ' + pts + ' 100,100'} fill={'url(#' + id + ')'} />
        <polyline
          points={pts}
          fill="none"
          stroke={color}
          vectorEffect="non-scaling-stroke"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
      </svg>
      <i style={{ left: progress + '%', top: y + '%' }} aria-hidden="true" />
      <span aria-hidden="true" style={{ left: progress + '%', top: y + '%' }}>
        <b style={{ translate: -clamp(progress, 8, 92) + '% ' + (y > 44 ? '-151%' : '51%') }}>
          {formatHeight(level)}
        </b>
      </span>
    </div>
  )
}

type Part = 'hour' | 'minute'
export interface TimePickerProps {
  label: string
  labels?: { hour: string; minute: string }
  value?: string
  defaultValue?: string
  onValueChange?: (time: string) => void
  minuteStep?: 1 | 5 | 10 | 15 | 30
  size?: number
  disabled?: boolean
  className?: string
}
const two = (n: number) => String(n).padStart(2, '0')
export function TimePicker({
  label,
  labels = { hour: 'Hours', minute: 'Minutes' },
  value,
  defaultValue = '09:00',
  onValueChange,
  minuteStep = 1,
  size = 202,
  disabled,
  className,
}: TimePickerProps) {
  const [time, set] = useValue(value, defaultValue, onValueChange)
  const [mode, pick] = useState<Part>('hour')
  const sane = /^([01]\d|2[0-3]):[0-5]\d$/.test(time) ? time : '00:00'
  const [hours, minutes] = sane.split(':').map(Number)
  const hour = mode === 'hour',
    active = hour ? hours : minutes
  const step = hour ? 1 : minuteStep
  const inner = hour && (hours > 12 || hours === 0)
  const rotation = hour ? (hours % 12) * 30 : minutes * 6
  const props = {
    label: labels[mode],
    min: 0,
    max: hour ? 23 : 60 - step,
    step,
    disabled,
    formatValue: two,
  }
  function update(n: number) {
    if (disabled) return
    const x = two(n)
    set(hour ? x + ':' + two(minutes) : two(hours) + ':' + x)
  }
  function locate(e: Contact) {
    const [x, y] = position(e),
      dx = x - 0.5,
      dy = y - 0.5
    const radius = Math.hypot(dx, dy)
    if (radius < 0.09) return
    const fraction = wrap(Math.atan2(dx, -dy) / (Math.PI * 2), 1)
    const n = hour ? Math.round(12 * fraction) % 12 : (Math.round((60 * fraction) / step) * step) % 60
    update(hour ? (radius < 0.335 ? (n === 0 ? 0 : n + 12) : n || 12) : n)
  }
  const handlers = useTrack(
    !!disabled,
    (e) => {
      locate(e)
      return sane
    },
    (_, e) => locate(e),
    (start, cancel) => {
      if (cancel) set(start)
      else if (hour) pick('minute')
    },
  )
  const slider = sliderAttributes(props, active, (n) => update(n))
  return (
    <div
      className={cx('lu-clock', className)}
      role="group"
      aria-label={label}
      style={styleVars({ '--lu-clock-size': clamp(size, 128, 390) + 'px' })}
    >
      <div className="lu-clock-top">
        <button
          type="button"
          disabled={disabled}
          aria-label={labels.hour + ' ' + two(hours)}
          aria-pressed={hour}
          onClick={() => pick('hour')}
        >
          {two(hours)}
        </button>
        <span>:</span>
        <button
          type="button"
          disabled={disabled}
          aria-label={labels.minute + ' ' + two(minutes)}
          aria-pressed={!hour}
          onClick={() => pick('minute')}
        >
          {two(minutes)}
        </button>
      </div>
      <div
        className="lu-dial-time"
        {...slider}
        {...handlers}
        aria-valuemax={Math.max(props.max, active)}
        onKeyDown={(e) => {
          if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault()
            pick(hour ? 'minute' : 'hour')
          } else slider.onKeyDown(e)
        }}
      >
        <i
          aria-hidden="true"
          style={styleVars({
            '--lu-clock-angle': rotation + 'deg',
            '--lu-clock-radius': inner ? '25%' : '41%',
          })}
        />
        <div aria-hidden="true" key={mode}>
          {Array.from({ length: hour ? 24 : 12 }, (_, i) => {
            const n = hour ? (i === 0 ? 12 : i === 12 ? 0 : i) : i * 5
            const a = (Math.PI / 6) * i,
              r = i >= 12 ? 25 : 41
            return (
              <span
                data-checked={n === active}
                data-inner={i >= 12}
                key={i}
                style={{ left: 50 + Math.sin(a) * r + '%', top: 50 - Math.cos(a) * r + '%' }}
              >
                {hour && i < 12 ? n : two(n)}
              </span>
            )
          })}
        </div>
      </div>
    </div>
  )
}
