import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { clamp, cx, useValue } from './internal.js'
import {
  captureTarget,
  boundedIndex,
  stepIndex,
  styleVars,
  Arrow,
  useDisplayEffect,
} from './precision.js'
import { reduced } from './physics.js'

interface IndexSelection {
  label: string
  index?: number
  defaultIndex?: number
  onIndexChange?: (index: number) => void
  disabled?: boolean
  className?: string
}

export interface WheelPickerProps extends IndexSelection {
  items: readonly string[]
  itemHeight?: number
  rows?: 3 | 5 | 7
}
export function WheelPicker({
  label,
  items,
  index,
  defaultIndex = 0,
  onIndexChange,
  disabled,
  className,
  rows = 5,
  itemHeight = 36,
}: WheelPickerProps) {
  const [active, select] = useValue(index, defaultIndex, onIndexChange)
  const current = boundedIndex(active, items.length)
  const id = useId(),
    box = useRef<HTMLDivElement>(null)
  const height = clamp(itemHeight, 26, 72)
  const [offset, shift] = useState(0)
  const pointer = useRef<{
    id: number
    y: number
    dy: number
    last: number
    v: number
  } | null>(null)
  const moved = useRef(false)
  function travel(e: PointerEvent<HTMLDivElement>) {
    const s = pointer.current
    if (!s || s.id !== e.pointerId || disabled) return
    const dy = e.clientY - s.y
    if (!moved.current && Math.abs(dy) < 4) return
    moved.current = true
    s.v = (dy - s.dy) / Math.max(10, e.timeStamp - s.last)
    s.last = e.timeStamp
    s.dy = dy
    shift(clamp(dy / height, current - items.length + 0.7, current + 0.3))
  }
  function end(e: PointerEvent<HTMLDivElement>) {
    const s = pointer.current
    if (!s || s.id !== e.pointerId) return
    pointer.current = null
    if (moved.current && !disabled && e.type === 'pointerup') {
      const momentum =
        e.timeStamp - s.last > 90 || reduced() ? 0 : clamp(s.v * 92, -height * 3, height * 3)
      select(boundedIndex(current - (s.dy + momentum) / height, items.length))
    }
    shift(0)
  }
  if (!items.length) return null
  return (
    <div
      ref={box}
      className={cx('lu-picker', className)}
      style={{ height: rows * height, ...styleVars({ '--lu-slot': height + 'px' }) }}
      role="listbox"
      aria-label={label}
      aria-disabled={disabled}
      aria-activedescendant={id + '-' + current}
      tabIndex={disabled ? -1 : 0}
      data-moving={offset !== 0}
      onKeyDown={(e) => {
        const i = stepIndex(e, current, items.length, true)
        if (i !== undefined && !disabled) select(i)
      }}
      onPointerDown={(e) => {
        if (disabled || pointer.current || e.button !== 0) return
        captureTarget(e)
        moved.current = false
        box.current?.focus({ preventScroll: true })
        pointer.current = {
          id: e.pointerId,
          y: e.clientY,
          last: e.timeStamp,
          dy: 0,
          v: 0,
        }
      }}
      onPointerMove={travel}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
    >
      {items.map((item, i) => {
        const d = i - current + offset,
          pos = clamp(d, -4.5, 4.5),
          angle = pos * (rows === 7 ? 17 : 22)
        return (
          <div
            role="option"
            key={i}
            id={id + '-' + i}
            aria-selected={i === current}
            onClick={(e) => {
              if (!disabled && (!moved.current || !e.detail)) select(i)
            }}
            style={{
              transform:
                'translateY(' +
                Math.round((pos - 0.5) * height) +
                'px) rotateX(' +
                -angle +
                'deg) scale(' +
                (1 - Math.min(0.28, Math.abs(d) * 0.09)) +
                ')',
              visibility: Math.abs(d) > rows / 2 ? 'hidden' : 'visible',
            }}
          >
            {item}
          </div>
        )
      })}
    </div>
  )
}

export interface SeatMapProps {
  label: string
  rows: readonly (readonly (string | null)[])[]
  unavailable?: readonly string[]
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (seats: string[]) => void
  limit?: number
  disabled?: boolean
  className?: string
}
export function SeatMap({
  label,
  rows,
  unavailable = [],
  value,
  defaultValue = [],
  onValueChange,
  limit = 1,
  disabled,
  className,
}: SeatMapProps) {
  const [selection, choose] = useValue<readonly string[]>(value, defaultValue, (v) =>
    onValueChange?.([...v]),
  )
  const room = useRef<HTMLDivElement>(null)
  const [focus, setFocus] = useState<string>()
  const blocked = new Set(unavailable)
  const available = rows.flat().filter((seat): seat is string => !!seat && !blocked.has(seat))
  const selected = Array.from(new Set(selection)).filter((item) => available.includes(item))
  const maxSeats = Math.max(1, Math.floor(limit) || 1)
  const current = focus && available.includes(focus) ? focus : (selected[0] ?? available[0])
  const columns = Math.max(1, ...rows.map((r) => r.length))
  function select(id: string) {
    if (disabled || blocked.has(id)) return
    if (selected.includes(id)) choose(selected.filter((s) => s !== id))
    else if (maxSeats === 1) choose([id])
    else if (selected.length < maxSeats) choose([...selected, id])
  }
  function navigate(e: KeyboardEvent, row: number, col: number) {
    if (e.metaKey || e.altKey || e.ctrlKey) return
    let r = row,
      c = col,
      dr = 0,
      dc = 0
    switch (e.key) {
      case 'ArrowUp':
        dr = -1
        break
      case 'ArrowDown':
        dr = 1
        break
      case 'ArrowRight':
        dc = 1
        break
      case 'ArrowLeft':
        dc = -1
        break
      case 'Home':
        c = -1
        dc = 1
        break
      case 'End':
        c = columns
        dc = -1
        break
      default:
        return
    }
    e.preventDefault()
    while (true) {
      r += dr
      c += dc
      if (r < 0 || r >= rows.length || c < 0 || c >= columns) return
      const item = rows[r][c]
      if (item && !blocked.has(item)) {
        room.current?.querySelector<HTMLButtonElement>('[data-cell="' + r + '-' + c + '"]')?.focus()
        return
      }
    }
  }
  return (
    <div
      dir="ltr"
      className={cx('lu-seats', className)}
      ref={room}
      role="group"
      aria-label={label}
      style={styleVars({ '--lu-cols': columns })}
    >
      {rows.map((row, r) => (
        <div className="lu-seat-row" key={r}>
          {row.map((seat, c) => {
            if (!seat) return <span key={c} aria-hidden="true" />
            const taken = blocked.has(seat),
              checked = selected.includes(seat)
            const full = maxSeats > 1 && !checked && selected.length >= maxSeats
            return (
              <button
                key={c}
                type="button"
                data-cell={r + '-' + c}
                disabled={disabled || taken}
                tabIndex={current === seat ? 0 : -1}
                aria-pressed={checked}
                aria-disabled={full || taken || disabled}
                onFocus={() => setFocus(seat)}
                onClick={() => select(seat)}
                onKeyDown={(e) => navigate(e, r, c)}
              >
                <span>{seat}</span>
                {checked && (
                  <svg aria-hidden="true" viewBox="0 0 12 12">
                    <path
                      d="m2.5 6 2.1 2.3L10 3"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}

export interface RouteMapProps extends IndexSelection {
  stops: readonly string[]
  color?: string
}
export function RouteMap({
  label,
  stops,
  index,
  defaultIndex = 0,
  onIndexChange,
  color,
  disabled,
  className,
}: RouteMapProps) {
  const [selected, select] = useValue(index, defaultIndex, onIndexChange)
  const current = boundedIndex(selected, stops.length)
  if (!stops.length) return null
  const steps = stops.length - 1
  const pos = (i: number) => (steps ? i / steps : 0.5)
  // The station positions and moving path share the same quadratic arch.
  const y = (p: number) => 66 - 182 * p * (1 - p)
  return (
    <div
      dir="ltr"
      role="group"
      aria-label={label}
      className={cx('lu-route', className)}
      style={styleVars({ '--lu-route': color })}
      onKeyDown={(e) => {
        const next = stepIndex(e, current, stops.length, true)
        if (!disabled && next !== undefined) {
          select(next)
          e.currentTarget.querySelectorAll('button')[next]?.focus({ preventScroll: true })
        }
      }}
    >
      <div className="lu-route-line">
        {steps > 0 && (
          <svg aria-hidden="true" viewBox="0 0 300 88" preserveAspectRatio="none">
            <path
              d="M0 66Q150 -25 300 66"
              pathLength="100"
              stroke="var(--lu-line)"
              strokeDasharray="1.8 2"
            />
            <path
              d="M0 66Q150 -25 300 66"
              pathLength="100"
              stroke="var(--lu-route, var(--lu-accent))"
              strokeDasharray="100"
              strokeDashoffset={100 - pos(current) * 100}
            />
          </svg>
        )}
        {stops.map((stop, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={current === i}
            disabled={disabled}
            style={{ left: pos(i) * 100 + '%', top: (y(pos(i)) / 88) * 100 + '%' }}
            tabIndex={current === i ? 0 : -1}
            data-past={i < current}
            onClick={() => select(i)}
          >
            <i />
            <span>{stop}</span>
          </button>
        ))}
        <span
          aria-hidden="true"
          className="lu-route-marker"
          style={{ left: pos(current) * 100 + '%', top: (y(pos(current)) / 88) * 100 + '%' }}
        >
          <span />
        </span>
      </div>
    </div>
  )
}

export interface SlideConfirmProps {
  label: string
  confirmLabel?: string
  successLabel?: string
  confirmed?: boolean
  defaultConfirmed?: boolean
  onConfirmedChange?: (confirmed: boolean) => void
  disabled?: boolean
  className?: string
}
export function SlideConfirm({
  label,
  confirmLabel = 'Tap to confirm',
  successLabel = 'Done',
  confirmed,
  defaultConfirmed = false,
  onConfirmedChange,
  disabled,
  className,
}: SlideConfirmProps) {
  const [done, change] = useValue(confirmed, defaultConfirmed, onConfirmedChange)
  const [armed, arm] = useState(false)
  const [progress, set] = useState(0)
  const start = useRef<{ x: number; width: number; dir: number; id: number; progress: number } | null>(
    null,
  )
  const drag = useRef(false)
  const reset = () => {
    set(0)
    arm(false)
    start.current = null
  }
  function finish(e: PointerEvent<HTMLButtonElement>) {
    const s = start.current
    if (!s || s.id !== e.pointerId) return
    if (e.type === 'pointerup' && s.progress >= 0.9 && !disabled && !done) change(true)
    start.current = null
    if (drag.current || e.type !== 'pointerup') reset()
  }
  return (
    <div className={cx('lu-slide', className)} style={styleVars({ '--lu-slide-p': done ? 1 : progress })}>
      <button
        type="button"
        disabled={disabled}
        aria-disabled={disabled || done}
        data-done={done}
        data-armed={armed}
        data-moving={progress > 0}
        onClick={(e) => {
          if (disabled || done || (drag.current && e.detail !== 0)) return
          if (armed || e.detail === 0) {
            change(true)
            reset()
          } else arm(true)
        }}
        onBlur={reset}
        onKeyDown={(e) => {
          if (e.key === 'Escape') reset()
        }}
        onPointerDown={(e) => {
          if (e.button !== 0 || disabled || done || start.current) return
          drag.current = false
          const el = e.currentTarget,
            rect = el.getBoundingClientRect(),
            dir = getComputedStyle(el).direction === 'rtl' ? -1 : 1
          if ((dir === 1 ? e.clientX - rect.left : rect.right - e.clientX) > rect.height) return
          el.setPointerCapture?.(e.pointerId)
          start.current = {
            x: e.clientX,
            width: Math.max(1, rect.width - rect.height),
            dir,
            id: e.pointerId,
            progress: 0,
          }
        }}
        onPointerMove={(e) => {
          const s = start.current
          if (!s || s.id !== e.pointerId || disabled || done) return
          const dx = (e.clientX - s.x) * s.dir
          if (!drag.current && Math.abs(dx) < 4) return
          drag.current = true
          s.progress = clamp(dx / s.width, 0, 1)
          set(s.progress)
        }}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
      >
        <span aria-live="polite">{done ? successLabel : armed ? confirmLabel : label}</span>
        <i aria-hidden="true">
          {done ? (
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path
                d="m5 11 4 4 8-9"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <Arrow direction="right" />
          )}
        </i>
      </button>
    </div>
  )
}

export interface SplitFlapProps {
  text: string
  label?: string
  size?: number
  duration?: number
  className?: string
}
export function SplitFlap({ text, label, size = 38, duration = 430, className }: SplitFlapProps) {
  const previous = useRef(text)
  const chars = Array.from(text),
    last = Array.from(previous.current)
  useDisplayEffect(() => {
    previous.current = text
  }, [text])
  return (
    <span
      role="img"
      aria-label={label ?? text}
      dir="ltr"
      className={cx('lu-flap', className)}
      style={{
        fontSize: clamp(size, 12, 116),
        ...styleVars({ '--lu-flip-ms': clamp(duration, 0, 2500) + 'ms' }),
      }}
    >
      {chars.map((char, i) => (
        <span aria-hidden="true" key={i} className={char === ' ' ? 'is-space' : undefined}>
          <span
            key={char}
            style={styleVars({ '--lu-flip-lag': duration > 0 ? Math.min(i, 12) * 28 + 'ms' : '0ms' })}
          >
            <b>{char}</b>
            <i>{last[i] ?? ' '}</i>
            <em>{char}</em>
          </span>
        </span>
      ))}
    </span>
  )
}
