import { useRef, useState, type ReactNode, type PointerEvent } from 'react'
import { clamp, cx, useValue } from './internal.js'
import { scaleFor, useDrag } from './gestures.js'
import {
  Axis,
  captureTarget,
  useDisplayEffect,
  boundedIndex,
  sliderAttributes,
  stepIndex,
  styleVars,
  type Scalar,
} from './precision.js'

export interface PowerButtonProps {
  label: string
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
  size?: number
  color?: string
  disabled?: boolean
  className?: string
}
export function PowerButton({
  label,
  pressed,
  defaultPressed = false,
  onPressedChange,
  color = '#31e5b3',
  size = 84,
  disabled,
  className,
}: PowerButtonProps) {
  const [on, toggle] = useValue(pressed, defaultPressed, onPressedChange)
  return (
    <button
      className={cx('lu-power', className)}
      type="button"
      aria-label={label}
      aria-pressed={on}
      onClick={() => toggle(!on)}
      disabled={disabled}
      style={styleVars({ '--power-glow': color, '--power-size': clamp(size, 36, 220) + 'px' })}
    >
      <span>
        <svg
          viewBox="0 0 40 40"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="3.35"
        >
          <path d="M20 3v16" />
          <path d="M12.5 8.2a14.3 14.3 0 1 0 15 0" />
        </svg>
      </span>
    </button>
  )
}

interface PlaneProps {
  label: string
  value?: readonly [number, number]
  defaultValue?: readonly [number, number]
  onValueChange?: (point: [number, number]) => void
  labels?: readonly [string, string]
  disabled?: boolean
  className?: string
}
function usePlane(props: PlaneProps, fallback: [number, number], firstMax: number) {
  const [raw, change] = useValue<readonly [number, number]>(
    props.value,
    props.defaultValue ?? fallback,
    (next) => props.onValueChange?.([next[0], next[1]]),
  )
  const round = (n: number, max: number) => Math.round(clamp(n, 0, max))
  const a = round(raw[0], firstMax),
    b = round(raw[1], 100)
  function update(x: number, y: number) {
    const next: [number, number] = [round(x, firstMax), round(y, 100)]
    if (!props.disabled && (a !== next[0] || b !== next[1])) change(next)
  }
  return { a, b, update }
}
export interface XYPadProps extends PlaneProps {
  color?: string
  height?: number
  grid?: number
}
export function XYPad({ color = '#73b8ff', height = 160, grid = 10, ...props }: XYPadProps) {
  const { a: x, b: y, update } = usePlane(props, [50, 50], 100)
  const { className, label, labels = ['X', 'Y'], disabled } = props
  const drag = useDrag(!!disabled, (_, a, b) => update(a * 100, (1 - b) * 100))
  return (
    <div
      role="group"
      aria-label={label}
      aria-disabled={disabled}
      dir="ltr"
      {...drag}
      className={cx('lu-surface lu-xy', className)}
      style={{
        ...styleVars({
          '--lu-x': x + '%',
          '--lu-y': 100 - y + '%',
          '--lu-zone': color,
          '--lu-grid': 100 / clamp(Math.round(grid), 2, 40) + '%',
        }),
        height: clamp(height, 88, 480),
      }}
    >
      <Axis label={labels[0]} value={x} disabled={disabled} onValueChange={(n) => update(n, y)} />
      <Axis
        label={labels[1]}
        axis="y"
        value={y}
        disabled={disabled}
        onValueChange={(n) => update(x, n)}
      />
      <i aria-hidden="true" />
      <b aria-hidden="true" />
      <span aria-hidden="true">
        {x} · {y}
      </span>
    </div>
  )
}
export interface ColorWheelProps extends PlaneProps {
  size?: number
  lightness?: number
}
export function ColorWheel({ size = 166, lightness = 55, ...props }: ColorWheelProps) {
  const { label, labels = ['Hue', 'Saturation'], disabled, className } = props
  const { a: h, b: s, update } = usePlane(props, [217, 84], 359)
  const drag = useDrag(!!disabled, (_, a, b) => {
    const radius = Math.hypot(a - 0.5, b - 0.5) * 200
    const angle = (Math.atan2(a - 0.5, 0.5 - b) * 180) / Math.PI
    update(radius < 1 ? h : Math.round(angle + 360) % 360, radius)
  })
  const angle = (h * Math.PI) / 180
  const l = clamp(lightness, 1, 99)
  return (
    <div
      role="group"
      aria-label={label}
      dir="ltr"
      aria-disabled={disabled}
      {...drag}
      className={cx('lu-surface lu-wheel', className)}
      style={{
        width: clamp(size, 80, 480),
        ...styleVars({
          '--lu-x': 50 + s * 0.5 * Math.sin(angle) + '%',
          '--lu-y': 50 - s * 0.5 * Math.cos(angle) + '%',
          '--lu-l': l + '%',
          '--lu-paint': 'hsl(' + h + ' ' + s + '% ' + l + '%)',
        }),
      }}
    >
      <Axis
        label={labels[0]}
        max={359}
        value={h}
        disabled={disabled}
        formatValue={(v) => v + '°'}
        onValueChange={(n) => update(n, s)}
      />
      <Axis
        label={labels[1]}
        value={s}
        axis="y"
        disabled={disabled}
        formatValue={(v) => v + '%'}
        onValueChange={(n) => update(h, n)}
      />
      <i aria-hidden="true" />
      <b aria-hidden="true" />
    </div>
  )
}

export interface LevelFaderProps extends Scalar {
  color?: string
  height?: number
  segments?: number
  showValue?: boolean
}
export function LevelFader({
  value,
  defaultValue,
  onValueChange,
  className,
  height = 160,
  segments = 24,
  color = '#57e8b4',
  showValue = true,
  ...props
}: LevelFaderProps) {
  const scale = scaleFor(props)
  const [raw, change] = useValue(value, defaultValue ?? scale.low, onValueChange)
  const current = scale.snap(raw),
    fraction = scale.ratio(current)
  const count = clamp(Math.round(segments), 4, 64)
  const drag = useDrag(!!props.disabled, (el, _x, y) => {
    const h = el.getBoundingClientRect().height
    change(scale.toValue(1 - (y * h - 12) / Math.max(1, h - 24)))
  })
  return (
    <div dir="ltr" className={cx('lu-fader', className)} style={styleVars({ '--lu-signal': color })}>
      <div
        className="lu-fader-rail"
        {...sliderAttributes(props, current, change, true)}
        {...drag}
        style={{ height: clamp(height, 88, 420) }}
      >
        <div aria-hidden="true">
          {Array.from({ length: count }, (_, i) => (
            <i
              key={i}
              data-lit={i < Math.round(fraction * count)}
              style={{ transitionDelay: Math.abs(i - fraction * count) * 1.5 + 'ms' }}
            />
          ))}
        </div>
        <b aria-hidden="true" style={{ bottom: fraction * 100 + '%' }} />
      </div>
      {showValue && <span aria-hidden="true">{props.formatValue?.(current) ?? current}</span>}
    </div>
  )
}

export interface CoverFlowProps {
  label: string
  items: readonly { id: string; label: string; content: ReactNode }[]
  index?: number
  defaultIndex?: number
  onIndexChange?: (index: number) => void
  size?: number
  disabled?: boolean
  className?: string
}
export function CoverFlow({
  label,
  items,
  index,
  defaultIndex = 0,
  onIndexChange,
  size = 118,
  disabled,
  className,
}: CoverFlowProps) {
  const [active, select] = useValue(index, defaultIndex, onIndexChange)
  const current = boundedIndex(active, items.length)
  const [offset, move] = useState(0)
  const pointer = useRef<{ x: number; t: number; id: number; distance: number; unit: number } | null>(
    null,
  )
  const swiped = useRef(false)
  const track = useRef<HTMLDivElement>(null)
  const focus = useRef(false)
  useDisplayEffect(() => {
    // Home / End can render a previously invisible target.
    if (focus.current)
      track.current
        ?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')
        ?.focus({ preventScroll: true })
    focus.current = false
  })
  function down(e: PointerEvent<HTMLDivElement>) {
    if (disabled || e.button !== 0 || pointer.current) return
    captureTarget(e)
    swiped.current = false
    const width = e.currentTarget.querySelector('button')?.offsetWidth ?? size
    pointer.current = {
      x: e.clientX,
      t: e.timeStamp,
      id: e.pointerId,
      distance: 0,
      unit: Math.max(40, width * 0.78),
    }
  }
  function travel(e: PointerEvent<HTMLDivElement>) {
    const start = pointer.current
    if (!start || start.id !== e.pointerId || disabled) return
    const d = e.clientX - start.x
    if (!swiped.current && Math.abs(d) < 5) return
    swiped.current = true
    start.distance = d / start.unit
    move(clamp(start.distance, current - items.length + 0.7, current + 0.3))
  }
  function finish(e: PointerEvent<HTMLDivElement>) {
    const start = pointer.current
    if (!start || start.id !== e.pointerId) return
    pointer.current = null
    if (!disabled && swiped.current && e.type === 'pointerup') {
      const motion = start.distance * (e.timeStamp - start.t < 230 ? 1.55 : 1)
      select(boundedIndex(current - Math.round(motion), items.length))
    }
    move(0)
  }
  if (!items.length) return null
  return (
    <div
      role="group"
      aria-label={label}
      ref={track}
      className={cx('lu-coverflow', className)}
      dir="ltr"
      style={styleVars({ '--lu-cover': clamp(size, 58, 360) + 'px' })}
      onPointerDown={down}
      onPointerMove={travel}
      onPointerUp={finish}
      onPointerCancel={finish}
      onLostPointerCapture={finish}
      onDragStart={(e) => e.preventDefault()}
      data-moving={offset !== 0}
      onKeyDown={(e) => {
        const next = stepIndex(e, current, items.length)
        if (next !== undefined && !disabled) {
          focus.current = next !== current
          select(next)
        }
      }}
    >
      {items.map((item, i) => {
        const d = i - current + offset,
          depth = Math.abs(d),
          angle = clamp(d, -1, 1)
        return (
          <button
            key={item.id}
            aria-label={item.label}
            type="button"
            aria-pressed={current === i}
            disabled={disabled}
            tabIndex={i === current ? 0 : -1}
            onClick={(e) => {
              if (!swiped.current || e.detail === 0) select(i)
            }}
            style={{
              transform:
                'translateX(' +
                (d * 41 + angle * 38) +
                '%) translateZ(' +
                -Math.min(depth, 3) * 32 +
                'px) rotateY(' +
                -angle * 50 +
                'deg) scale(' +
                (1 - Math.min(depth, 3) * 0.09) +
                ')',
              zIndex: 1000 - Math.round(depth * 100),
              opacity: clamp(3 - depth, 0, 1),
              visibility: depth >= 3 ? 'hidden' : 'visible',
            }}
          >
            <span aria-hidden="true">{item.content}</span>
          </button>
        )
      })}
    </div>
  )
}
