import { useRef, useState, type ReactNode } from 'react'
import { cx, clamp, useValue } from './internal.js'
import { boundedIndex, styleVars } from './precision.js'
import { useSingleChoice, type SingleChoice } from './selection.js'
import { useTrack, position, type Contact } from './surface.js'

export interface EnvelopeProps {
  label: string
  children: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  color?: string
  seal?: ReactNode
  disabled?: boolean
  className?: string
}
export function Envelope({
  label,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  color = '#7c94bb',
  seal,
  disabled,
  className,
}: EnvelopeProps) {
  const [show, set] = useValue(open, defaultOpen, onOpenChange)
  return (
    <button
      type="button"
      className={cx('lu-mail', className)}
      aria-expanded={show}
      disabled={disabled}
      onClick={() => set(!show)}
      style={styleVars({ '--lu-mail': color })}
    >
      <span className="lu-sr">{label} </span>
      <span className="lu-mail-flap" aria-hidden="true">
        <span>{seal}</span>
      </span>
      <span className="lu-mail-note" aria-hidden={!show}>
        {children}
      </span>
      <span className="lu-mail-fold" aria-hidden="true" />
    </button>
  )
}
export interface FanItem {
  label: string
  value: string
  content: ReactNode
  disabled?: boolean
}
export interface CardFanProps extends SingleChoice {
  items: readonly FanItem[]
  angle?: number
}
export function CardFan({ items, angle = 13, ...props }: CardFanProps) {
  const { current, enabled, option, choose } = useSingleChoice(items, props)
  const [drag, setDrag] = useState(0)
  const track = useTrack(
    !!props.disabled || !enabled.length,
    (e) => ({
      x: e.clientX,
      base: enabled.indexOf(current),
      item: (e.target as Element).closest('button')?.dataset.index,
      dx: 0,
    }),
    (s, e) => {
      s.dx = e.clientX - s.x
      setDrag(clamp(s.dx, -120, 120))
    },
    (s, cancel, e) => {
      setDrag(0)
      if (cancel) return
      const delta = e.clientX - s.x
      if (Math.abs(delta) < 8) {
        if (s.item !== undefined) choose(Number(s.item), true)
        return
      }
      const shift =
        Math.sign(delta) *
        Math.max(1, Math.round(Math.abs(delta) / Math.max(35, e.currentTarget.clientWidth * 0.24)))
      choose(enabled[boundedIndex(s.base - shift, enabled.length)], true)
    },
  )
  const gap = clamp(130 / Math.max(1, items.length - 1), 10, 48)
  return (
    <div {...track} className={cx('lu-fan', props.className)} role="radiogroup" aria-label={props.label}>
      {items.map((item, i) => {
        const d = i - current
        const offset = i - (items.length - 1) / 2
        const deflect = offset * gap + drag * 0.175
        const skew = clamp(offset * clamp(angle, 0, 30), -42, 42) + drag * 0.055
        return (
          <button
            key={item.value}
            {...option(i)}
            data-index={i}
            aria-label={item.label}
            style={{
              zIndex: items.length - Math.abs(d),
              transform:
                'translate(' +
                deflect +
                '%,' +
                (Math.abs(skew) * 0.64 - (d === 0 ? 12 : 0)) +
                '%) rotate(' +
                (d === 0 ? skew * 0.4 : skew) +
                'deg)',
            }}
          >
            {item.content}
          </button>
        )
      })}
    </div>
  )
}

export type SignaturePoint = readonly [number, number]
export type SignatureStroke = readonly SignaturePoint[]
export interface SignaturePadProps {
  label: string
  value?: readonly SignatureStroke[]
  defaultValue?: readonly SignatureStroke[]
  onValueChange?: (strokes: readonly SignatureStroke[]) => void
  ink?: string
  weight?: number
  undoLabel?: string
  clearLabel?: string
  disabled?: boolean
  className?: string
}
function smooth(stroke: SignatureStroke) {
  if (!stroke.length) return ''
  let d = 'M' + stroke[0]
  for (let i = 1; i < stroke.length; i++) {
    const [x, y] = stroke[i],
      p = stroke[i - 1]
    d += ' Q' + p + ' ' + (x + p[0]) / 2 + ' ' + (y + p[1]) / 2
  }
  return d + ' L' + stroke[stroke.length - 1] + ' l.01 0'
}
export function SignaturePad({
  label,
  value,
  defaultValue = [],
  onValueChange,
  ink,
  weight = 2.6,
  undoLabel = 'Undo',
  clearLabel = 'Clear',
  disabled,
  className,
}: SignaturePadProps) {
  const [strokes, set] = useValue(value, defaultValue, onValueChange)
  const [draft, draw] = useState<SignatureStroke>([])
  const [cursor, move] = useState<SignaturePoint>([150, 56])
  const keys = useRef<SignaturePoint[] | null>(null)
  function point(e: Contact): SignaturePoint {
    const [x, y] = position(e)
    return [Math.round(clamp(x, 0, 1) * 3000) / 10, Math.round(clamp(y, 0, 1) * 1120) / 10]
  }
  const track = useTrack(
    !!disabled,
    (e) => {
      keys.current = null
      const path = [point(e)]
      draw(path)
      return path
    },
    (path, e) => {
      const p = point(e),
        q = path[path.length - 1]
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.6) return
      path.push(p)
      draw(path.slice())
    },
    (path, cancel) => {
      draw([])
      if (!cancel) set([...strokes, path])
    },
  )
  function end(commit: boolean) {
    if (commit && keys.current?.length) set([...strokes, keys.current])
    keys.current = null
    draw([])
  }
  return (
    <div className={cx('lu-signature', className)} style={{ color: ink }}>
      <div
        className="lu-signature-sheet"
        {...track}
        role="application"
        aria-label={label}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        aria-keyshortcuts="Space Enter ArrowUp ArrowRight ArrowDown ArrowLeft Escape"
        onBlur={() => {
          if (keys.current) end(!disabled)
        }}
        onKeyDown={(e) => {
          if (
            disabled ||
            e.currentTarget.hasAttribute('data-tracking') ||
            e.metaKey ||
            e.altKey ||
            e.ctrlKey
          )
            return
          const [x, y] = cursor
          const n = e.shiftKey ? 12 : 3
          const delta: Record<string, SignaturePoint> = {
            ArrowUp: [0, -n],
            ArrowDown: [0, n],
            ArrowRight: [n, 0],
            ArrowLeft: [-n, 0],
          }
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault()
            if (e.repeat) return
            if (keys.current) end(true)
            else {
              keys.current = [cursor]
              draw([cursor])
            }
          } else if (e.key === 'Escape' && keys.current) {
            e.preventDefault()
            e.stopPropagation()
            end(false)
          } else if (delta[e.key]) {
            e.preventDefault()
            const p: SignaturePoint = [
              clamp(x + delta[e.key][0], 0, 300),
              clamp(y + delta[e.key][1], 0, 112),
            ]
            move(p)
            if (keys.current) {
              keys.current.push(p)
              draw(keys.current.slice())
            }
          }
        }}
      >
        <svg
          viewBox="0 0 300 112"
          fill="none"
          aria-hidden="true"
          stroke="currentColor"
          strokeWidth={clamp(weight, 0.5, 18)}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 89h282" opacity=".28" strokeWidth="1" strokeDasharray="2 4" />
          {[...strokes, draft].map((s, i) => (
            <path d={smooth(s)} key={i} />
          ))}
          <circle className="lu-signature-pen" cx={cursor[0]} cy={cursor[1]} r="5" strokeWidth="1.4" />
        </svg>
      </div>
      <div className="lu-signature-tools">
        <button
          type="button"
          disabled={disabled || !strokes.length}
          onClick={() => set(strokes.slice(0, -1))}
        >
          {undoLabel}
        </button>
        <button type="button" disabled={disabled || !strokes.length} onClick={() => set([])}>
          {clearLabel}
        </button>
      </div>
    </div>
  )
}
export interface InkStampProps {
  label: string
  children: ReactNode
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (next: boolean) => void
  ink?: string
  angle?: number
  disabled?: boolean
  className?: string
}
export function InkStamp({
  label,
  children,
  pressed,
  defaultPressed = false,
  onPressedChange,
  ink = '#ba332b',
  angle = -12,
  disabled,
  className,
}: InkStampProps) {
  const [stamped, set] = useValue(pressed, defaultPressed, onPressedChange)
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={stamped}
      className={cx('lu-imprint', className)}
      style={styleVars({ '--lu-stamp': ink, '--lu-imprint': clamp(angle, -90, 90) + 'deg' })}
      onClick={() => set(!stamped)}
    >
      <span className="lu-sr">{label} </span>
      <span className="lu-impression">{children}</span>
    </button>
  )
}
