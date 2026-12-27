import { useId, useRef, useState } from 'react'
import type { ReactNode, CSSProperties } from 'react'
import { clamp, cx, useValue, type Size } from './internal.js'
import { scaleFor, useDrag, type ScaleProps } from './gestures.js'
import { percent } from './physics.js'

type NumericProps = ScaleProps & {
  label: string
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  formatValue?: (value: number) => string
  className?: string
}
function horizontal(el: HTMLElement, x: number) {
  return getComputedStyle(el).direction === 'rtl' ? 1 - x : x
}
export interface DialProps extends NumericProps {
  size?: number
  color?: string
}
export function Dial({
  label,
  value,
  defaultValue,
  onValueChange,
  formatValue = String,
  className,
  size = 132,
  color,
  disabled = false,
  ...options
}: DialProps) {
  const scale = scaleFor(options)
  const [state, set] = useValue(value, defaultValue ?? scale.low, onValueChange)
  const current = scale.snap(state)
  const pct = scale.ratio(current)
  const last = useRef(pct)
  const drag = useDrag(disabled, (el, x, y, start) => {
    if (start) el.focus({ preventScroll: true })
    if (Math.hypot(x - 0.5, y - 0.5) < 0.13) return
    let degrees = (Math.atan2(x - 0.5, 0.5 - y) * 180) / Math.PI
    if (!start && Math.abs(degrees - (last.current * 270 - 135)) > 180)
      degrees = last.current < 0.5 ? -135 : 135
    last.current = percent((degrees + 135) / 270)
    set(scale.toValue(last.current))
  })
  return (
    <div
      className={cx('lu-dial', className)}
      {...drag}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      aria-label={label}
      aria-valuenow={current}
      aria-valuemin={scale.low}
      aria-valuemax={scale.top}
      aria-valuetext={formatValue(current)}
      onKeyDown={(e) => {
        if (!disabled) scale.key(e, current, set, false)
      }}
      style={
        {
          '--lu-dial-size': clamp(size, 76, 480) + 'px',
          '--lu-dial-color': color,
          '--lu-dial-angle': pct * 270 - 135 + 'deg',
        } as CSSProperties
      }
    >
      <svg viewBox="0 0 120 120" aria-hidden="true">
        {Array.from({ length: 49 }, (_, i) => (
          <line
            key={i}
            x1="60"
            y1="3"
            x2="60"
            y2={i % 6 ? 8 : 12}
            strokeLinecap="round"
            strokeWidth={i % 6 ? 1.8 : 2.5}
            transform={'rotate(' + (-135 + (270 * i) / 48) + ' 60 60)'}
            stroke={i <= pct * 48 ? 'var(--lu-dial-color,var(--lu-accent))' : 'var(--lu-dim)'}
          />
        ))}
      </svg>
      <span className="lu-dial-cap" aria-hidden="true">
        <span>{formatValue(current)}</span>
      </span>
    </div>
  )
}

export interface RangeSliderProps extends ScaleProps {
  label: string
  labels?: readonly [string, string]
  value?: readonly [number, number]
  defaultValue?: readonly [number, number]
  onValueChange?: (next: [number, number]) => void
  formatValue?: (n: number) => string
  className?: string
}
export function RangeSlider({
  label,
  labels = ['下限', '上限'],
  value,
  defaultValue,
  onValueChange,
  formatValue = String,
  disabled = false,
  className,
  ...options
}: RangeSliderProps) {
  const scale = scaleFor(options)
  const [range, update] = useValue<readonly [number, number]>(
    value,
    defaultValue ?? [scale.low, scale.top],
    (next) => onValueChange?.([next[0], next[1]]),
  )
  const start = scale.snap(Math.min(range[0], range[1]))
  const end = scale.snap(Math.max(range[0], range[1]))
  const knob = useRef(0)
  function change(i: number, v: number) {
    const a = i === 0 ? Math.min(v, end) : start
    const b = i === 1 ? Math.max(v, start) : end
    if (a !== start || b !== end) update([a, b])
  }
  const drag = useDrag(disabled, (el, x, _y, first, e) => {
    const v = scale.toValue(horizontal(el, x))
    if (first) {
      const hit = (e.target as HTMLElement).dataset.knob
      knob.current = hit !== undefined ? Number(hit) : v < (start + end) / 2 ? 0 : 1
      el.querySelectorAll<HTMLElement>('[role=slider]')[knob.current]?.focus({ preventScroll: true })
      if (hit !== undefined) return
    }
    if (start === end) knob.current = v < start ? 0 : 1
    change(knob.current, v)
  })
  return (
    <div role="group" aria-label={label} className={cx('lu-range', className, disabled && 'lu-inactive')}>
      <div className="lu-range-rail" {...drag}>
        <span
          aria-hidden="true"
          style={{
            insetInlineStart: scale.ratio(start) * 100 + '%',
            width: (scale.ratio(end) - scale.ratio(start)) * 100 + '%',
          }}
        />
        {[start, end].map((v, i) => (
          <span
            key={i}
            role="slider"
            aria-label={labels[i]}
            tabIndex={disabled ? -1 : 0}
            data-knob={i}
            aria-disabled={disabled}
            aria-valuemin={i ? start : scale.low}
            aria-valuemax={i ? scale.top : end}
            aria-valuenow={v}
            aria-valuetext={formatValue(v)}
            style={{ insetInlineStart: scale.ratio(v) * 100 + '%' }}
            onKeyDown={(e) => {
              if (!disabled) scale.key(e, v, (n) => change(i, n))
            }}
          />
        ))}
      </div>
    </div>
  )
}

export interface ColorSwatchProps {
  label: string
  options: readonly { label: string; value: string; color: string; disabled?: boolean }[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  size?: Size
  className?: string
  disabled?: boolean
}
export function ColorSwatch({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  size = 'md',
  className,
  disabled,
}: ColorSwatchProps) {
  const id = useId()
  const [current, update] = useValue(
    value,
    defaultValue ?? options.find((o) => !o.disabled)?.value ?? '',
    onValueChange,
  )
  return (
    <div role="radiogroup" aria-label={label} className={cx('lu-swatches', 'lu-' + size, className)}>
      {options.map((o) => (
        <label className="lu-swatch" title={o.label} key={o.value}>
          <input
            type="radio"
            name={id}
            aria-label={o.label}
            value={o.value}
            disabled={disabled || o.disabled}
            checked={o.value === current}
            onChange={() => update(o.value)}
          />
          <span style={{ background: o.color }} />
        </label>
      ))}
    </div>
  )
}

export interface RatingProps {
  label: string
  value?: number
  defaultValue?: number
  onValueChange?: (rating: number) => void
  max?: number
  disabled?: boolean
  color?: string
  formatLabel?: (n: number) => string
  className?: string
}
export function Rating({
  label,
  value,
  defaultValue = 0,
  onValueChange,
  max = 5,
  disabled,
  color,
  formatLabel = (n) => n + ' 星',
  className,
}: RatingProps) {
  const id = useId()
  const [current, set] = useValue(value, defaultValue, onValueChange)
  const [hover, over] = useState(0)
  const count = Math.floor(clamp(max, 1, 10))
  const selected = Math.round(clamp(current, 0, count))
  return (
    <div
      className={cx('lu-rate', className)}
      role="radiogroup"
      aria-label={label}
      style={{ '--lu-rate-color': color } as CSSProperties}
      onPointerLeave={() => over(0)}
      onPointerCancel={() => over(0)}
    >
      {Array.from({ length: count }, (_, i) => (
        <label
          key={i}
          className={cx(((!disabled && hover) || selected) > i && 'lu-rated')}
          onPointerEnter={(e) => {
            if (!disabled && e.pointerType !== 'touch') over(i + 1)
          }}
        >
          <input
            type="radio"
            name={id}
            value={i + 1}
            checked={selected === i + 1}
            aria-label={formatLabel(i + 1)}
            disabled={disabled}
            onChange={() => set(i + 1)}
          />
          <svg width="28" height="28" aria-hidden="true" viewBox="0 0 24 24">
            <path
              d="M11.1 3a1 1 0 0 1 1.8 0l2.5 5.1 5.7.8c.9.14 1.2 1.2.55 1.82l-4.1 4 .98 5.6c.15.9-.78 1.54-1.55 1.12L12 18.8l-5 2.64c-.77.42-1.7-.22-1.55-1.12l.98-5.6-4.1-4c-.65-.62-.35-1.68.55-1.82l5.7-.8Z"
              fill="currentColor"
            />
          </svg>
        </label>
      ))}
    </div>
  )
}

export interface ImageCompareProps {
  before: ReactNode
  after: ReactNode
  label: string
  labels?: readonly [string, string]
  value?: number
  defaultValue?: number
  onValueChange?: (v: number) => void
  className?: string
  aspectRatio?: number
}
export function ImageCompare({
  label,
  before,
  after,
  labels = ['原图', '效果'],
  value,
  defaultValue = 50,
  onValueChange,
  className,
  aspectRatio = 1.5,
}: ImageCompareProps) {
  const [state, set] = useValue(value, defaultValue, onValueChange)
  const fraction = clamp(state, 0, 100)
  const scale = scaleFor({})
  const drag = useDrag(false, (el, x, _y, first) => {
    if (first) el.focus({ preventScroll: true })
    set(scale.toValue(x))
  })
  return (
    <div
      role="slider"
      aria-label={label}
      aria-valuenow={fraction}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={labels[0] + ' ' + fraction + '%'}
      tabIndex={0}
      className={cx('lu-compare', className)}
      style={{ '--lu-split': fraction + '%', aspectRatio: clamp(aspectRatio, 0.1, 10) } as CSSProperties}
      {...drag}
      onKeyDown={(e) => scale.key(e, fraction, set, false)}
      onDoubleClick={() => set(50)}
    >
      <div className="lu-compare-view" aria-hidden="true">
        {after}
        <span>{labels[1]}</span>
      </div>
      <div className="lu-compare-view lu-compare-before" aria-hidden="true">
        {before}
        <span>{labels[0]}</span>
      </div>
      <div className="lu-compare-divider" aria-hidden="true">
        <span>
          <svg width="22" height="16" viewBox="0 0 22 16" fill="none">
            <path
              d="M7 4 3 8l4 4m8-8 4 4-4 4"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    </div>
  )
}

export interface WaveformProps extends NumericProps {
  samples: readonly number[]
  height?: number
  color?: string
}
export function Waveform({
  label,
  value,
  defaultValue,
  onValueChange,
  samples,
  height = 54,
  color,
  formatValue = String,
  disabled = false,
  className,
  ...options
}: WaveformProps) {
  const scale = scaleFor(options)
  const [state, set] = useValue(value, defaultValue ?? scale.low, onValueChange)
  const current = clamp(state, scale.low, scale.top)
  const [hover, setHover] = useState<number>()
  const drag = useDrag(disabled, (el, x, _y, start) => {
    if (start) el.focus({ preventScroll: true })
    set(scale.toValue(horizontal(el, x)))
  })
  return (
    <div
      className={cx('lu-waveform', className)}
      role="slider"
      aria-label={label}
      aria-valuemin={scale.low}
      aria-valuemax={scale.top}
      aria-valuenow={current}
      aria-valuetext={formatValue(current)}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      style={{ height: clamp(height, 32, 200), color }}
      {...drag}
      onPointerMove={(e) => {
        drag.onPointerMove(e)
        if (disabled || e.pointerType === 'touch') return
        const box = e.currentTarget.getBoundingClientRect()
        setHover(percent(horizontal(e.currentTarget, (e.clientX - box.left) / box.width)))
      }}
      onPointerLeave={() => setHover(undefined)}
      onKeyDown={(e) => {
        if (!disabled) scale.key(e, current, set)
      }}
    >
      {samples.map((v, i) => {
        const gap = hover === undefined ? 1 : Math.abs((i + 0.5) / samples.length - hover)
        return (
          <span
            aria-hidden="true"
            key={i}
            className={i < scale.ratio(current) * samples.length ? 'lu-wave-played' : undefined}
            style={{
              height: clamp(Math.abs(v) * 87, 9, 87) + '%',
              transform: 'scaleY(' + (1 + Math.max(0, 1 - gap * 16) * 0.25) + ')',
            }}
          />
        )
      })}
    </div>
  )
}
