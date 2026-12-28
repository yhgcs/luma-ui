import { useRef, useState, useEffect, type ReactNode, type ButtonHTMLAttributes } from 'react'
import { clamp, cx, useValue } from './internal.js'
import { useMotionVisible, useTrack } from './surface.js'
import { styleVars } from './precision.js'

export interface LiquidGaugeProps {
  label: string
  value: number
  size?: number
  color?: string
  bubbles?: number
  shape?: 'circle' | 'rounded' | 'fill'
  paused?: boolean
  children?: ReactNode
  className?: string
}
export function LiquidGauge({
  label,
  value,
  size = 142,
  color = '#256dff',
  bubbles = 8,
  shape = 'circle',
  paused = false,
  children,
  className,
}: LiquidGaugeProps) {
  const root = useRef<HTMLDivElement>(null),
    moving = useMotionVisible(root, !paused)
  const level = clamp(value, 0, 100)
  return (
    <div
      ref={root}
      className={cx('lu-liquid', className)}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={level}
      aria-label={label}
      data-shape={shape}
      data-flow={moving}
      style={styleVars({
        '--lu-liquid': color,
        '--glass-size': clamp(size, 48, 620) + 'px',
        '--lu-level': 100 - level + '%',
      })}
    >
      <div aria-hidden="true" className="lu-water">
        {[0, 1].map((i) => (
          <svg key={i} viewBox="0 0 200 20" preserveAspectRatio="none">
            <path fill="currentColor" d="M0 10Q25 0 50 10T100 10T150 10T200 10V20H0Z" />
          </svg>
        ))}
        {Array.from({ length: clamp(Math.floor(bubbles), 0, 60) }, (_, i) => (
          <i
            key={i}
            style={styleVars({
              '--bubble-x': 7 + ((i * 37.17) % 86) + '%',
              '--bubble-y': 4 + ((i * 69) % 86) + '%',
              '--bubble-d': 3 + ((i * 73) % 8) + 'px',
              '--rise-time': 2 + (i % 5) * 0.68 + 's',
              '--rise-delay': -i * 1.74 + 's',
            })}
          />
        ))}
      </div>
      {children}
    </div>
  )
}

export interface PeelStickerProps {
  label: string
  children: ReactNode
  reveal: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  size?: number
  disabled?: boolean
  className?: string
}
export function PeelSticker({
  label,
  children,
  reveal,
  open,
  defaultOpen = false,
  onOpenChange,
  size = 132,
  disabled = false,
  className,
}: PeelStickerProps) {
  const [shown, toggle] = useValue(open, defaultOpen, onOpenChange)
  const [partial, preview] = useState<number>()
  const suppress = useRef(false)
  const handlers = useTrack(
    disabled,
    (e) => {
      suppress.current = false
      return {
        sum: e.clientX + e.clientY,
        base: shown ? 1 : 0,
        length: e.currentTarget.clientWidth || 1,
        next: shown,
      }
    },
    (s, e) => {
      const offset = s.sum - e.clientX - e.clientY
      if (Math.abs(offset) < 5 && !suppress.current) return
      suppress.current = true
      const t = clamp(s.base + offset / (s.length * 1.22), 0, 1)
      s.next = t > 0.46
      preview(t)
    },
    (s, cancel) => {
      preview(undefined)
      if (suppress.current && !cancel) toggle(s.next)
    },
  )
  const fold = partial ?? (shown ? 1 : 0)
  const edge = clamp(0.64 - fold * 1.7, -1.05, 1) * 100
  return (
    <button
      className={cx('lu-peel', className)}
      type="button"
      disabled={disabled}
      aria-pressed={shown}
      style={styleVars({
        '--peel-size': clamp(size, 56, 620) + 'px',
        '--peel-line': edge + '%',
        '--peel-fold': edge / 2 + 50 + '%',
      })}
      {...handlers}
      onClick={(e) => {
        if (!suppress.current || !e.detail) toggle(!shown)
      }}
    >
      <span aria-hidden={!shown}>{reveal}</span>
      <span className="lu-peel-face" aria-hidden={shown}>
        {children}
      </span>
      <span className="lu-peel-bend" aria-hidden="true" />
      <span className="lu-sr">{label}</span>
    </button>
  )
}

export interface ChipOption {
  value: string
  label: ReactNode
  disabled?: boolean
}
export interface ChoiceChipsProps {
  label: string
  options: readonly ChipOption[]
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (values: string[]) => void
  limit?: number
  disabled?: boolean
  className?: string
}
export function ChoiceChips({
  label,
  options,
  value,
  defaultValue = [],
  onValueChange,
  limit = Infinity,
  disabled = false,
  className,
}: ChoiceChipsProps) {
  const [selected, update] = useValue<readonly string[]>(value, defaultValue, (ids) =>
    onValueChange?.([...ids]),
  )
  const values = [...new Set(selected)].filter((id) => options.some((o) => o.value === id))
  return (
    <div role="group" aria-label={label} className={cx('lu-chips', className)}>
      {options.map((o) => {
        const on = values.includes(o.value)
        return (
          <button
            type="button"
            key={o.value}
            aria-pressed={on}
            disabled={disabled || o.disabled || (!on && values.length >= Math.max(0, Math.floor(limit)))}
            onClick={() => update(on ? values.filter((x) => x !== o.value) : [...values, o.value])}
          >
            <span aria-hidden="true">
              <svg
                viewBox="0 0 16 16"
                width="15"
                height="15"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
              >
                <path d="m2.5 8.3 3.8 3.6 7-7.4" />
              </svg>
            </span>
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export interface ConfettiButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  particles?: number
  colors?: readonly string[]
}
const confetti = ['#fa4971', '#ffa224', '#7258ff', '#00b59e', '#4f93ff']
export function ConfettiButton({
  particles = 26,
  colors = confetti,
  children,
  onClick,
  className,
  type = 'button',
  ...props
}: ConfettiButtonProps) {
  const [burst, fire] = useState(0)
  useEffect(() => {
    if (!burst) return
    const stop = setTimeout(() => fire(0), 1450)
    return () => clearTimeout(stop)
  }, [burst])
  const hues = colors.length ? colors : confetti
  return (
    <button
      {...props}
      type={type}
      className={cx('lu-confetti', className)}
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
          fire((n) => n + 1)
      }}
    >
      {children}
      {burst > 0 && (
        <span aria-hidden="true" key={burst}>
          {Array.from({ length: clamp(Math.floor(particles), 0, 90) }, (_, i) => {
            const a = i * 2.4 + burst * 0.08
            return (
              <i
                key={i}
                style={styleVars({
                  '--cx': Math.cos(a) * (55 + ((i * 7) % 85)) + 'px',
                  '--cy': -50 - Math.abs(Math.sin(a)) * (25 + ((i * 43) % 72)) + 'px',
                  '--fall': 760 + ((i * 83) % 380) + 'ms',
                  '--cc': hues[i % hues.length],
                  '--spin': (i % 2 ? -1 : 1) * (210 + ((i * 47) % 510)) + 'deg',
                })}
              />
            )
          })}
        </span>
      )}
    </button>
  )
}
