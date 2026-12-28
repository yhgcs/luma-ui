import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { cx, clamp, useValue } from './internal.js'
import { useMotionVisible, useTrack, wrap } from './surface.js'
import { scaleFor } from './gestures.js'
import { sliderAttributes, styleVars, type Scalar } from './precision.js'
import { useSingleChoice, type SingleChoice } from './selection.js'

export interface AnalogClockProps {
  label: string
  seconds?: number
  offsetMinutes?: number
  size?: number
  dial?: string
  ink?: string
  accent?: string
  signature?: string
  numerals?: boolean
  className?: string
}
export function AnalogClock({
  label,
  seconds,
  offsetMinutes,
  size = 208,
  dial = '#173d43',
  ink = '#fff4d4',
  accent = '#ff8554',
  signature,
  numerals = false,
  className,
}: AnalogClockProps) {
  const face = useRef<HTMLDivElement>(null)
  const [time, setTime] = useState<number | null>(null)
  const live = seconds === undefined
  const animated = useMotionVisible(face, live)
  useEffect(() => {
    if (!live) return
    let id: ReturnType<typeof setTimeout>
    function tick() {
      const date = new Date()
      setTime(Math.floor(date.getTime() / 1000) + (offsetMinutes ?? -date.getTimezoneOffset()) * 60)
      id = setTimeout(tick, 1005 - date.getMilliseconds())
    }
    function sync() {
      clearTimeout(id)
      if (!document.hidden) tick()
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      clearTimeout(id)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [live, offsetMinutes])
  const now = wrap(seconds ?? time ?? 0, 86400)
  const stamp = [3600, 60, 1]
    .map((unit, i) => String(Math.floor(now / unit) % (i ? 60 : 24)).padStart(2, '0'))
    .join(':')
  return (
    <div
      className={cx('lu-analog', className)}
      ref={face}
      role="img"
      aria-label={live && time === null ? label : label + ' · ' + stamp}
      style={styleVars({
        '--lu-dial-size': clamp(size, 56, 1024) + 'px',
        '--lu-dial': dial,
        '--lu-dial-ink': ink,
        '--lu-dial-accent': accent,
      })}
    >
      <svg viewBox="-100 -100 200 200" aria-hidden="true" fill="currentColor">
        {Array.from({ length: 60 }, (_, i) => (
          <rect
            key={i}
            x={i % 5 ? -0.42 : -1.7}
            y="-93"
            width={i % 5 ? 0.84 : 3.4}
            height={i % 5 ? 4 : 11}
            rx=".5"
            opacity={i % 5 ? 0.68 : 1}
            transform={'rotate(' + i * 6 + ')'}
          />
        ))}
        {numerals &&
          Array.from({ length: 12 }, (_, i) => (
            <text
              key={i}
              fontSize="13"
              textAnchor="middle"
              y="4.5"
              transform={'rotate(' + i * 30 + ') translate(0 -69) rotate(' + -i * 30 + ')'}
            >
              {i || 12}
            </text>
          ))}
        {signature && (
          <text textAnchor="middle" y="-36" fontSize="8" letterSpacing="1.5">
            {signature}
          </text>
        )}
        <g className="lu-analog-hands">
          <path d="M-3 9 -3 -46 0 -56 3 -46 3 9Z" transform={'rotate(' + now / 120 + ')'} />
          <path d="M-2.2 13 -2.2 -69 0 -79 2.2 -69 2.2 13Z" transform={'rotate(' + now / 10 + ')'} />
          <g fill={accent} transform={'rotate(' + now * 6 + ')'}>
            <g className={animated ? 'lu-analog-sweep' : undefined} key={Math.floor(now)}>
              <rect x="-.68" y="-90" width="1.36" height="116" rx=".6" />
              <circle cy="19" r="3.3" />
            </g>
            <circle r="5" />
            <circle r="2" fill={dial} />
          </g>
        </g>
      </svg>
    </div>
  )
}

export interface MaterialOption {
  value: string
  label: string
  color: string
  finish?: 'metal' | 'woven' | 'matte' | 'pearl'
  disabled?: boolean
}
export interface MaterialPickerProps extends SingleChoice {
  items: readonly MaterialOption[]
  showLabels?: boolean
}
export function MaterialPicker({ items, showLabels = false, ...props }: MaterialPickerProps) {
  const { option } = useSingleChoice(items, props)
  return (
    <div className={cx('lu-material', props.className)} role="radiogroup" aria-label={props.label}>
      {items.map((item, index) => (
        <button key={item.value} {...option(index)} aria-label={item.label} title={item.label}>
          <span style={styleVars({ '--lu-swatch': item.color })} data-finish={item.finish ?? 'metal'} />
          {showLabels && item.label}
        </button>
      ))}
    </div>
  )
}

export interface ExplodedViewProps extends Scalar {
  layers: readonly ReactNode[]
  tilt?: number
  spread?: number
}
export function ExplodedView({ layers, tilt = 52, spread = 80, ...props }: ExplodedViewProps) {
  const scale = scaleFor(props)
  const [raw, change] = useValue(props.value, props.defaultValue ?? scale.low, props.onValueChange)
  const value = scale.snap(raw)
  const ratio = scale.ratio(value)
  const track = useTrack(
    !!props.disabled,
    (e) => ({ value, y: e.clientY, travel: Math.max(50, e.currentTarget.clientHeight * 0.62) }),
    (s, e) => change(scale.toValue(scale.ratio(s.value) + (s.y - e.clientY) / s.travel)),
    (s, cancel) => {
      if (cancel) change(s.value)
    },
  )
  return (
    <div
      {...sliderAttributes(props, value, change, true)}
      {...track}
      className={cx('lu-explode', props.className)}
    >
      <div
        aria-hidden="true"
        style={{
          transform:
            'scale(' +
            (1 - 0.26 * ratio) +
            ') rotateX(' +
            clamp(tilt, -80, 80) * ratio +
            'deg) rotateZ(' +
            -20 * ratio +
            'deg)',
        }}
      >
        {layers.map((layer, i) => (
          <div
            key={i}
            style={{
              transform:
                'translateZ(' +
                (i / Math.max(1, layers.length - 1) - 0.5) * clamp(spread, 0, 200) * ratio +
                'cqw)',
            }}
          >
            {layer}
          </div>
        ))}
      </div>
    </div>
  )
}

export interface MorphPanelProps {
  summary: ReactNode
  children: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  className?: string
}
export function MorphPanel({
  summary,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled,
  className,
}: MorphPanelProps) {
  const [show, set] = useValue(open, defaultOpen, onOpenChange)
  const toggle = useRef<HTMLButtonElement>(null)
  const id = useId()
  return (
    <div
      className={cx('lu-morph', className)}
      data-open={show}
      onKeyDown={(e) => {
        if (show && !disabled && e.key === 'Escape' && !e.defaultPrevented) {
          e.preventDefault()
          e.stopPropagation()
          set(false)
          toggle.current?.focus()
        }
      }}
    >
      <button
        type="button"
        disabled={disabled}
        ref={toggle}
        aria-expanded={show}
        aria-controls={id}
        onClick={() => set(!show)}
      >
        {summary}
        <svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20">
          <path d="M4 10h12M10 4v12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </button>
      <div id={id} className="lu-morph-body" aria-hidden={!show}>
        <div>
          <div>{children}</div>
        </div>
      </div>
    </div>
  )
}
