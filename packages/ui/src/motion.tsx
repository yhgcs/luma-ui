import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode, CSSProperties, HTMLAttributes, PointerEvent } from 'react'
import { Button, type ButtonProps } from './basic.js'
import { cx, clamp, useValue } from './internal.js'
import { reduced, useSpringPosition } from './physics.js'

const useDisplayEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
function pointer(e: PointerEvent<HTMLElement>) {
  const box = e.currentTarget.getBoundingClientRect()
  return [
    clamp((2 * (e.clientX - box.left)) / box.width - 1, -1, 1),
    clamp((2 * (e.clientY - box.top)) / box.height - 1, -1, 1),
  ]
}

export interface MagneticButtonProps extends ButtonProps {
  strength?: number
}
export const MagneticButton = forwardRef<HTMLButtonElement, MagneticButtonProps>(function MagneticButton(
  { strength = 9, children, onPointerMove, onPointerLeave, onPointerCancel, onBlur, className, ...props },
  ref,
) {
  const go = useSpringPosition()
  const shift = (el: HTMLElement, x = 0, y = 0) =>
    go(x, y, (dx, dy) => {
      el.style.setProperty('--lu-dx', dx.toFixed(2) + 'px')
      el.style.setProperty('--lu-dy', dy.toFixed(2) + 'px')
    })
  return (
    <Button
      {...props}
      ref={ref}
      className={cx('lu-magnetic', className)}
      onPointerMove={(e) => {
        onPointerMove?.(e)
        if (e.defaultPrevented || e.pointerType === 'touch' || reduced() || e.currentTarget.disabled)
          return
        const [x, y] = pointer(e)
        const d = clamp(strength, 0, 24)
        shift(e.currentTarget, x * d, y * d * 0.7)
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e)
        shift(e.currentTarget)
      }}
      onPointerCancel={(e) => {
        onPointerCancel?.(e)
        shift(e.currentTarget)
      }}
      onBlur={(e) => {
        onBlur?.(e)
        shift(e.currentTarget)
      }}
    >
      <span className="lu-magnetic-inner">{children}</span>
    </Button>
  )
})

export interface TiltCardProps extends HTMLAttributes<HTMLDivElement> {
  angle?: number
  glare?: boolean
  disabled?: boolean
}

export function TiltCard({
  angle = 10,
  glare = true,
  disabled,
  className,
  children,
  onPointerMove,
  onPointerLeave,
  onPointerCancel,
  ...props
}: TiltCardProps) {
  const go = useSpringPosition()
  function position(el: HTMLElement, x = 0, y = 0) {
    go(x, y, (dx, dy) => {
      el.style.setProperty('--lu-tilt-x', dx.toFixed(4))
      el.style.setProperty('--lu-tilt-y', dy.toFixed(4))
      el.style.setProperty('--lu-glow', String(Math.min(1, Math.hypot(dx, dy) * 1.8)))
    })
  }
  return (
    <div
      {...props}
      className={cx('lu-tilt', disabled && 'lu-paused', className)}
      onPointerMove={(e) => {
        onPointerMove?.(e)
        if (e.defaultPrevented || disabled || e.pointerType === 'touch' || reduced()) return
        const [x, y] = pointer(e)
        position(e.currentTarget, x, y)
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e)
        position(e.currentTarget)
      }}
      onPointerCancel={(e) => {
        onPointerCancel?.(e)
        position(e.currentTarget)
      }}
    >
      <div
        className="lu-tilt-plane"
        style={{ '--lu-angle': clamp(angle, 0, 30) + 'deg' } as CSSProperties}
      >
        {children}
        {glare && <span className="lu-tilt-glare" aria-hidden="true" />}
      </div>
    </div>
  )
}

export interface FlipCardProps {
  front: ReactNode
  back: ReactNode
  label: string
  axis?: 'x' | 'y'
  flipped?: boolean
  defaultFlipped?: boolean
  onFlippedChange?: (value: boolean) => void
  disabled?: boolean
  className?: string
}

export function FlipCard({
  front,
  back,
  label,
  axis = 'y',
  flipped,
  defaultFlipped = false,
  onFlippedChange,
  disabled,
  className,
}: FlipCardProps) {
  const [open, set] = useValue(flipped, defaultFlipped, onFlippedChange)
  return (
    <button
      type="button"
      aria-pressed={open}
      title={label}
      className={cx('lu-flip', 'lu-flip-' + axis, className)}
      disabled={disabled}
      onClick={() => set(!open)}
    >
      <span className="lu-sr">{label} </span>
      <span className="lu-flip-panes">
        <span aria-hidden={open}>{front}</span>
        <span aria-hidden={!open}>{back}</span>
      </span>
    </button>
  )
}

export interface ReactionProps {
  label: string
  active?: boolean
  defaultActive?: boolean
  onActiveChange?: (active: boolean) => void
  count?: number
  disabled?: boolean
  color?: string
  className?: string
}
export function Reaction({
  label,
  active,
  defaultActive = false,
  onActiveChange,
  count,
  disabled,
  color,
  className,
}: ReactionProps) {
  const [on, set] = useValue(active, defaultActive, onActiveChange)
  const [burst, setBurst] = useState(0)
  return (
    <button
      type="button"
      className={cx('lu-reaction', className)}
      aria-pressed={on}
      aria-label={count === undefined ? label : label + ' ' + count}
      title={label}
      disabled={disabled}
      style={{ '--lu-heart': color } as CSSProperties}
      onClick={() => {
        set(!on)
        if (!on) setBurst((v) => v + 1)
      }}
    >
      <span className="lu-reaction-symbol" aria-hidden="true">
        <svg width="23" height="23" viewBox="0 0 24 24">
          <path
            d="M12 20.5C9 18 2 13.7 2 8.3 2 2.6 9.1 1.2 12 6.2 14.9 1.2 22 2.6 22 8.3 22 13.7 15 18 12 20.5Z"
            fill={on ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
        {on && burst > 0 && (
          <span key={burst} className="lu-reaction-burst">
            {Array.from({ length: 10 }, (_, i) => (
              <i key={i} style={{ '--lu-ray': i * 36 + 'deg' } as CSSProperties} />
            ))}
          </span>
        )}
      </span>
      {count !== undefined && <span>{count}</span>}
    </button>
  )
}

export interface TextRevealProps {
  text: string
  effect?: 'rise' | 'blur' | 'wave'
  stagger?: number
  className?: string
}
export function TextReveal({ text, effect = 'rise', stagger = 50, className }: TextRevealProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [visible, show] = useState(false)
  useDisplayEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined' || reduced()) {
      show(true)
      return
    }
    el.classList.add('lu-reveal-await')
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        el.classList.remove('lu-reveal-await')
        show(true)
        observer.disconnect()
      }
    })
    observer.observe(el)
    return () => {
      el.classList.remove('lu-reveal-await')
      observer.disconnect()
    }
  }, [])
  const chars =
    typeof Intl.Segmenter === 'function'
      ? Array.from(
          new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text),
          (s) => s.segment,
        )
      : Array.from(text)
  return (
    <span
      ref={ref}
      className={cx('lu-reveal', 'lu-reveal-' + effect, visible && 'lu-reveal-in', className)}
    >
      <span className="lu-sr">{text}</span>
      <span key={text + effect + stagger} aria-hidden="true">
        {chars.map((char, i) => (
          <span key={i} style={{ animationDelay: Math.min(1250, clamp(stagger, 0, 250) * i) + 'ms' }}>
            {char}
          </span>
        ))}
      </span>
    </span>
  )
}

export interface CardStackProps {
  label: string
  items: readonly { id: string; content: ReactNode }[]
  index?: number
  defaultIndex?: number
  onIndexChange?: (next: number) => void
  labels?: { next: string; previous: string }
  className?: string
}

export function CardStack({
  label,
  items,
  index,
  defaultIndex = 0,
  onIndexChange,
  labels = { previous: '上一张', next: '下一张' },
  className,
}: CardStackProps) {
  const [current, set] = useValue(index, defaultIndex, onIndexChange)
  const count = items.length
  const shown = Math.floor(clamp(current, 0, Math.max(count - 1, 0)))
  const drag = useRef<{ id: number; x: number; time: number } | null>(null)
  const surface = useRef<HTMLDivElement>(null)
  const last = useRef(shown)
  const dir = useRef(1)
  function move(direction: number) {
    if (count < 2) return
    dir.current = direction
    set((shown + direction + count) % count)
  }
  function reset() {
    drag.current = null
    surface.current?.style.removeProperty('--lu-drag')
    surface.current?.removeAttribute('data-dragging')
  }
  useDisplayEffect(() => {
    if (last.current === shown) return
    const old = last.current
    last.current = shown
    const top = surface.current?.querySelector<HTMLElement>('[data-depth="0"]')
    const delta = (shown - old + count) % count
    const direction = count === 2 ? dir.current : delta > count / 2 ? -1 : 1
    if (top && !reduced())
      top.animate?.(
        [
          {
            transform: 'translateX(' + direction * 19 + '%) rotate(' + direction * 6 + 'deg) scale(.945)',
            opacity: 0.65,
          },
          {
            transform:
              'translateX(' + direction * -1.3 + '%) rotate(' + direction * -0.8 + 'deg) scale(1.01)',
            opacity: 1,
            offset: 0.65,
          },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 455, easing: 'cubic-bezier(.2,.75,.3,1)' },
      )
  }, [shown, count])
  return (
    <div
      className={cx('lu-stack', className)}
      role="group"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
        e.preventDefault()
        move(
          (e.key === 'ArrowRight' ? 1 : -1) *
            (getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1),
        )
      }}
    >
      <div
        ref={surface}
        className="lu-stack-surface"
        onPointerDown={(e) => {
          if (e.button !== 0 || count < 2 || drag.current) return
          drag.current = { id: e.pointerId, x: e.clientX, time: e.timeStamp }
          e.currentTarget.setPointerCapture?.(e.pointerId)
          e.currentTarget.setAttribute('data-dragging', '')
        }}
        onPointerMove={(e) => {
          if (drag.current?.id !== e.pointerId) return
          const dx = clamp((e.clientX - drag.current.x) / (e.currentTarget.clientWidth || 1), -0.66, 0.66)
          e.currentTarget.style.setProperty('--lu-drag', String(dx))
        }}
        onPointerUp={(e) => {
          if (drag.current?.id !== e.pointerId) return
          const dx = e.clientX - drag.current.x
          if (
            Math.abs(dx) > Math.min(66, e.currentTarget.clientWidth * 0.22) ||
            (Math.abs(dx) > 16 && Math.abs(dx) / (e.timeStamp - drag.current.time + 1) > 0.4)
          )
            move((dx > 0 ? -1 : 1) * (getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1))
          reset()
        }}
        onLostPointerCapture={reset}
        onPointerCancel={reset}
      >
        {items.map((item, i) => {
          const depth = (i - shown + count) % count
          if (depth >= 3) return null
          return (
            <div key={item.id} className="lu-stack-layer" data-depth={depth} aria-hidden={depth !== 0}>
              {item.content}
            </div>
          )
        })}
      </div>
      {count > 1 && (
        <div className="lu-stack-actions">
          <button type="button" aria-label={labels.previous} onClick={() => move(-1)}>
            <span aria-hidden="true">‹</span>
          </button>
          <span aria-live="polite" aria-atomic="true">
            {shown + 1} / {count}
          </span>
          <button type="button" aria-label={labels.next} onClick={() => move(1)}>
            <span aria-hidden="true">›</span>
          </button>
        </div>
      )}
    </div>
  )
}
