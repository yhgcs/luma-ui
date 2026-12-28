import { useEffect, useRef, useState, type ReactNode, type PointerEvent } from 'react'
import { clamp, cx, useValue } from './internal.js'
import { scaleFor, useDrag } from './gestures.js'
import { Axis, sliderAttributes, styleVars, type Scalar } from './precision.js'
import { percent, reduced } from './physics.js'

export type BezierCurve = readonly [number, number, number, number]
export interface BezierEditorProps {
  label: string
  value?: BezierCurve
  defaultValue?: BezierCurve
  onValueChange?: (curve: BezierCurve) => void
  progress?: number
  disabled?: boolean
  className?: string
}
const round = (n: number) => Number(n.toFixed(3))
const cubic = (a: number, b: number, t: number) =>
  3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t

export function BezierEditor({
  label,
  value,
  defaultValue = [0.22, 1, 0.36, 1],
  onValueChange,
  progress,
  disabled,
  className,
}: BezierEditorProps) {
  const [raw, change] = useValue(value, defaultValue, onValueChange)
  const curve = raw.map((n, i) => (i % 2 ? clamp(n, -0.5, 1.5) : percent(n)))
  const [x1, y1, x2, y2] = curve
  const handle = useRef(0)
  function update(start: number, x: number, y: number) {
    const a = round(percent(x)),
      b = round(clamp(y, -0.5, 1.5))
    if (disabled || (curve[start] === a && curve[start + 1] === b)) return
    change(start === 0 ? [a, b, x2, y2] : [x1, y1, a, b])
  }
  const drag = useDrag(!!disabled, (el, u, v, first, e) => {
    const x = (u - 0.1) / 0.8,
      y = 1.5 - 2 * v
    if (first) {
      const rect = el.getBoundingClientRect()
      const dist = (a: number, b: number) =>
        Math.hypot((x - a) * rect.width * 0.8, (y - b) * rect.height * 0.5)
      const knob = (e.target as HTMLElement).closest?.('[data-handle]')
      handle.current = knob
        ? Number(knob.getAttribute('data-handle'))
        : dist(x1, y1) <= dist(x2, y2)
          ? 0
          : 2
      if (knob) return
    }
    update(handle.current, x, y)
  })
  const X = (x: number) => 10 + 80 * x,
    Y = (y: number) => 75 - 50 * y
  const t = percent(progress ?? 0.5)
  return (
    <div
      className={cx('lu-curve', className)}
      dir="ltr"
      role="group"
      aria-label={label}
      aria-disabled={disabled}
      {...drag}
    >
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path
          d="M10 75V25H90V75ZM10 75 90 25"
          stroke="var(--lu-muted)"
          strokeDasharray="3 4"
          opacity=".55"
        />
        <path
          d={'M10 75 L' + X(x1) + ' ' + Y(y1) + ' M90 25 L' + X(x2) + ' ' + Y(y2)}
          stroke="currentColor"
          opacity=".65"
        />
        <path
          d={'M10 75 C' + X(x1) + ' ' + Y(y1) + ' ' + X(x2) + ' ' + Y(y2) + ' 90 25'}
          stroke="var(--lu-accent)"
          strokeWidth="3.5"
        />
      </svg>
      {[0, 2].map((i) => (
        <span
          className="lu-point"
          key={i}
          data-handle={i}
          style={{ left: X(curve[i]) + '%', top: Y(curve[i + 1]) + '%' }}
        >
          <Axis
            label={'X' + (1 + i / 2)}
            value={curve[i]}
            disabled={disabled}
            step={0.01}
            max={1}
            onValueChange={(v) => update(i, v, curve[i + 1])}
          />
          <Axis
            label={'Y' + (1 + i / 2)}
            axis="y"
            value={curve[i + 1]}
            disabled={disabled}
            step={0.01}
            min={-0.5}
            max={1.5}
            onValueChange={(v) => update(i, curve[i], v)}
          />
        </span>
      ))}
      {progress !== undefined && (
        <i
          aria-hidden="true"
          style={{ left: X(cubic(x1, x2, t)) + '%', top: Y(cubic(y1, y2, t)) + '%' }}
        />
      )}
    </div>
  )
}

export interface ScrubberProps extends Scalar {
  tickSpacing?: number
  majorEvery?: number
}
export function Scrubber({
  value,
  defaultValue,
  onValueChange,
  tickSpacing = 9,
  majorEvery = 10,
  className,
  ...props
}: ScrubberProps) {
  const scale = scaleFor(props),
    spacing = clamp(tickSpacing, 4, 36)
  const major = clamp(Math.round(majorEvery), 2, 50)
  const by = props.step && props.step > 0 && Number.isFinite(props.step) ? props.step : 1
  const [raw, change] = useValue(value, defaultValue ?? scale.low, onValueChange)
  const current = scale.snap(raw)
  const origin = useRef({ value: 0, x: 0, moved: false })
  const drag = useDrag(!!props.disabled, (el, _, _y, start, e) => {
    if (start) {
      origin.current = { value: current, x: e.clientX, moved: false }
      el.focus({ preventScroll: true })
      return
    }
    const state = origin.current
    if (Math.abs(e.clientX - state.x) < 3 && !state.moved) return
    state.moved = true
    change(scale.snap(state.value - ((e.clientX - state.x) / spacing) * by))
  })
  const pivot = (current - scale.low) / by
  const format = props.formatValue ?? String
  return (
    <div
      dir="ltr"
      className={cx('lu-ruler', className)}
      {...sliderAttributes(props, current, change)}
      {...drag}
      onClick={(e) => {
        if (!e.detail || origin.current.moved || props.disabled) return
        const rect = e.currentTarget.getBoundingClientRect()
        change(scale.snap(current + ((e.clientX - rect.left - rect.width / 2) / spacing) * by))
      }}
    >
      <b aria-hidden="true">{format(current)}</b>
      <div aria-hidden="true">
        {Array.from({ length: 121 }, (_, i) => {
          const index = Math.floor(pivot) + i - 60
          const amount = scale.low + by * index
          if (index < 0 || amount > scale.top + 1e-10) return null
          return (
            <i
              key={index}
              data-major={index % major === 0}
              style={{ left: 'calc(50% + ' + (index - pivot) * spacing + 'px)' }}
            >
              {index % major === 0 && <small>{format(scale.snap(amount))}</small>}
            </i>
          )
        })}
      </div>
    </div>
  )
}

export interface GradientStop {
  offset: number
  color: string
}
export interface GradientEditorProps {
  label: string
  value?: readonly GradientStop[]
  defaultValue?: readonly GradientStop[]
  onValueChange?: (stops: GradientStop[]) => void
  labels?: { stop: string; color: string; add: string; remove: string }
  disabled?: boolean
  maxStops?: number
  className?: string
}
const initialStops = [
  { offset: 0, color: '#5127f9' },
  { offset: 52, color: '#fd7788' },
  { offset: 100, color: '#ffdf86' },
]
export function GradientEditor({
  value,
  defaultValue = initialStops,
  onValueChange,
  label,
  labels = { stop: 'Stop', color: 'Color', add: 'Add stop', remove: 'Remove stop' },
  maxStops = 8,
  disabled,
  className,
}: GradientEditorProps) {
  const [raw, change] = useValue<readonly GradientStop[]>(value, defaultValue, (next) =>
    onValueChange?.([...next]),
  )
  const stops = (raw.length < 2 ? initialStops.slice(0, 2) : raw)
    .map((stop) => ({
      offset: clamp(Math.round(stop.offset), 0, 100),
      color: /^#[0-9a-f]{6}$/i.test(stop.color) ? stop.color : '#000000',
    }))
    .sort((a, b) => a.offset - b.offset)
  const [selected, select] = useState(0)
  const index = Math.min(selected, stops.length - 1)
  const rail = useRef<HTMLDivElement>(null)
  const active = useRef(0)
  function bounds(i: number) {
    return [stops[i - 1]?.offset ?? 0, stops[i + 1]?.offset ?? 100] as const
  }
  function patch(i: number, update: Partial<GradientStop>) {
    if (disabled || !stops[i]) return
    const stop = { ...stops[i], ...update }
    stop.offset = clamp(Math.round(stop.offset), ...bounds(i))
    if (stop.offset !== stops[i].offset || stop.color !== stops[i].color)
      change(stops.map((s, k) => (k === i ? stop : s)))
  }
  function add() {
    if (disabled || stops.length >= maxStops) return
    let gap = -1,
      slot = 1
    for (let k = 1; k < stops.length; k++) {
      const length = stops[k].offset - stops[k - 1].offset
      if (length > gap) {
        gap = length
        slot = k
      }
    }
    const a = stops[slot - 1],
      b = stops[slot]
    const color =
      '#' +
      [1, 3, 5]
        .map((i) =>
          Math.round((parseInt(a.color.slice(i, i + 2), 16) + parseInt(b.color.slice(i, i + 2), 16)) / 2)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    change([
      ...stops.slice(0, slot),
      { offset: Math.round((a.offset + b.offset) / 2), color },
      ...stops.slice(slot),
    ])
    select(slot)
  }
  const drag = useDrag(!!disabled, (el, x, _, start, e) => {
    if (start) {
      const knob = (e.target as HTMLElement).closest?.('[data-stop]')
      const nearest = stops.reduce(
        (best, s, i) =>
          Math.abs(s.offset - x * 100) < Math.abs(stops[best].offset - x * 100) ? i : best,
        0,
      )
      const i = knob ? Number(knob.getAttribute('data-stop')) : nearest
      active.current = i
      select(i)
      el.querySelectorAll<HTMLElement>('[role=slider]')[i]?.focus({ preventScroll: true })
      if (knob) return
    }
    patch(active.current, { offset: x * 100 })
  })
  const css = stops.map((s) => s.color + ' ' + s.offset + '%').join(',')
  return (
    <div role="group" aria-label={label} className={cx('lu-stops', className)} dir="ltr">
      <div
        className="lu-stop-track"
        ref={rail}
        {...drag}
        style={{ background: 'linear-gradient(90deg,' + css + ')' }}
      >
        {stops.map((s, i) => {
          const [min, max] = bounds(i)
          return (
            <span
              key={i}
              data-stop={i}
              data-current={index === i}
              onFocus={() => select(i)}
              style={{ left: s.offset + '%', backgroundColor: s.color }}
              {...sliderAttributes(
                { label: labels.stop + ' ' + (i + 1), min, max, disabled, formatValue: (v) => v + '%' },
                s.offset,
                (offset) => patch(i, { offset }),
              )}
            />
          )
        })}
      </div>
      <div className="lu-stop-tools">
        <label style={{ background: stops[index].color }}>
          <input
            type="color"
            aria-label={labels.color}
            value={stops[index].color}
            disabled={disabled}
            onChange={(e) => patch(index, { color: e.target.value })}
          />
        </label>
        <span>{stops[index].color.toUpperCase()}</span>
        <small>{stops[index].offset}%</small>
        <button
          disabled={disabled || stops.length <= 2}
          type="button"
          aria-label={labels.remove}
          onClick={() => {
            change(stops.filter((_, i) => i !== index))
            select(Math.max(0, index - 1))
          }}
        >
          −
        </button>
        <button
          disabled={disabled || stops.length >= maxStops}
          type="button"
          aria-label={labels.add}
          onClick={add}
        >
          +
        </button>
      </div>
    </div>
  )
}

export type TransformValue = { x: number; y: number; scale: number; rotate: number }
export interface TransformBoxProps {
  label: string
  labels?: { scale: string; rotate: string }
  children: ReactNode
  value?: TransformValue
  defaultValue?: TransformValue
  onValueChange?: (value: TransformValue) => void
  onCommit?: (value: TransformValue) => void
  disabled?: boolean
  className?: string
  handles?: boolean
}
const centered: TransformValue = { x: 50, y: 50, scale: 1, rotate: 0 }
function tidy(t: TransformValue) {
  return {
    x: round(clamp(t.x, 0, 100)),
    y: round(clamp(t.y, 0, 100)),
    scale: round(clamp(t.scale, 0.35, 2.2)),
    rotate: Math.round(clamp(t.rotate, -180, 180)),
  }
}
export function TransformBox({
  label,
  labels = { scale: 'Scale', rotate: 'Rotate' },
  children,
  value,
  defaultValue = centered,
  onValueChange,
  onCommit,
  disabled,
  className,
  handles = true,
}: TransformBoxProps) {
  const [raw, change] = useValue(value, defaultValue, onValueChange)
  const current = tidy(raw)
  const gesture = useRef<{
    id: number
    x: number
    y: number
    angle: number
    distance: number
    mode: string
    initial: TransformValue
    latest: TransformValue
  } | null>(null)
  function patch(changes: Partial<TransformValue>, save = true) {
    if (disabled) return
    const next = tidy({ ...current, ...changes })
    change(next)
    if (save) onCommit?.(next)
    return next
  }
  function point(e: PointerEvent<HTMLDivElement>, t: TransformValue) {
    const box = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - box.left,
      y = e.clientY - box.top
    const dx = x - (box.width * t.x) / 100,
      dy = y - (box.height * t.y) / 100
    return {
      x: (x / Math.max(box.width, 1)) * 100,
      y: (y / Math.max(box.height, 1)) * 100,
      angle: (Math.atan2(dy, dx) * 180) / Math.PI,
      distance: Math.hypot(dx, dy),
    }
  }
  function end(e: PointerEvent<HTMLDivElement>) {
    const s = gesture.current
    if (!s || s.id !== e.pointerId) return
    gesture.current = null
    e.currentTarget.removeAttribute('data-dragging')
    if (!disabled) {
      if (e.type === 'pointercancel') change(s.initial)
      else onCommit?.(s.latest)
    }
  }
  return (
    <div
      dir="ltr"
      className={cx('lu-transform', className)}
      role="group"
      aria-label={label}
      aria-disabled={disabled}
      data-handles={handles}
      onPointerDown={(e) => {
        if (e.button !== 0 || gesture.current || disabled) return
        const mode = (e.target as Element).closest('[data-transform]')?.getAttribute('data-transform')
        if (!mode) return
        e.currentTarget.setPointerCapture?.(e.pointerId)
        e.currentTarget.setAttribute('data-dragging', '')
        gesture.current = {
          id: e.pointerId,
          initial: current,
          latest: current,
          mode,
          ...point(e, current),
        }
      }}
      onPointerMove={(e) => {
        const s = gesture.current
        if (!s || s.id !== e.pointerId || disabled) return
        const p = point(e, s.initial)
        const changes =
          s.mode === 'scale'
            ? { scale: (s.initial.scale * p.distance) / Math.max(1, s.distance) }
            : s.mode === 'rotate'
              ? { rotate: ((s.initial.rotate + p.angle - s.angle + 900) % 360) - 180 }
              : { x: s.initial.x + p.x - s.x, y: s.initial.y + p.y - s.y }
        s.latest = patch(changes, false) ?? s.latest
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
    >
      <div
        className="lu-transform-object"
        data-transform="move"
        style={{
          left: current.x + '%',
          top: current.y + '%',
          transform:
            'translate(-50%,-50%) rotate(' + current.rotate + 'deg) scale(' + current.scale + ')',
          ...styleVars({ '--lu-counter': 1 / current.scale }),
        }}
      >
        <Axis label="X" value={current.x} disabled={disabled} onValueChange={(x) => patch({ x })} />
        <Axis label="Y" value={current.y} disabled={disabled} onValueChange={(y) => patch({ y })} />
        <span className="lu-transform-content">{children}</span>
        <span
          data-transform="scale"
          className="lu-transform-grip"
          {...sliderAttributes(
            {
              label: labels.scale,
              disabled,
              min: 0.35,
              max: 2.2,
              step: 0.05,
              formatValue: (n) => Math.round(n * 100) + '%',
            },
            current.scale,
            (scale) => patch({ scale }),
          )}
        >
          <svg
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 16 16"
            stroke="currentColor"
            fill="none"
            strokeWidth="1.6"
          >
            <path d="M3 3h6M3 3v6M13 13H7m6 0V7M3 3l10 10" />
          </svg>
        </span>
        <span
          data-transform="rotate"
          className="lu-transform-grip"
          {...sliderAttributes(
            { label: labels.rotate, disabled, min: -180, max: 180, formatValue: (n) => n + '°' },
            current.rotate,
            (rotate) => patch({ rotate }),
          )}
        >
          <svg
            aria-hidden="true"
            width="15"
            height="15"
            viewBox="0 0 16 16"
            stroke="currentColor"
            fill="none"
            strokeWidth="1.6"
          >
            <path d="M13 7a5 5 0 1 0-1 4M13 2v5H8" />
          </svg>
        </span>
      </div>
    </div>
  )
}

export interface KineticTypeProps {
  text: string
  effect?: 'wave' | 'arc' | 'stretch'
  amplitude?: number
  progress?: number
  duration?: number
  className?: string
}
export function KineticType({
  text,
  effect = 'wave',
  amplitude = 1,
  progress,
  duration = 1700,
  className,
}: KineticTypeProps) {
  const [phase, setPhase] = useState(0)
  const controlled = progress !== undefined
  useEffect(() => {
    if (controlled) return
    if (reduced() || !(duration > 0) || typeof requestAnimationFrame === 'undefined') {
      setPhase(0)
      return
    }
    const start = performance.now()
    let frame = 0
    function play(now: number) {
      const t = percent((now - start) / duration)
      if (t >= 1 || reduced()) {
        setPhase(0)
        return
      }
      setPhase(t)
      frame = requestAnimationFrame(play)
    }
    frame = requestAnimationFrame(play)
    return () => cancelAnimationFrame(frame)
  }, [text, effect, duration, controlled])
  const item =
    typeof Intl.Segmenter === 'function'
      ? Array.from(
          new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text),
          (g) => g.segment,
        )
      : Array.from(text)
  const p = (progress ?? phase) * Math.PI * 2
  const a = clamp(amplitude, 0, 1.5)
  return (
    <span className={cx('lu-type', className)} role="img" aria-label={text}>
      {item.map((char, i) => {
        const x = (i / Math.max(1, item.length - 1) - 0.5) * 2
        const angle = p + x * Math.PI * 0.87
        const transform =
          effect === 'arc'
            ? 'translateY(' +
              round((x * x - 0.5) * a * (0.58 + 0.34 * Math.cos(p))) +
              'em) rotate(' +
              round(x * a * (24 + 14 * Math.cos(p))) +
              'deg)'
            : effect === 'stretch'
              ? 'scaleY(' + round(1 + a * (0.1 + 0.49 * Math.sin(angle))) + ')'
              : 'translateY(' +
                round(0.25 * a * Math.sin(angle)) +
                'em) rotate(' +
                round(11 * a * Math.cos(angle)) +
                'deg)'
        return (
          <span aria-hidden="true" key={i} style={{ transform }}>
            {char}
          </span>
        )
      })}
    </span>
  )
}
