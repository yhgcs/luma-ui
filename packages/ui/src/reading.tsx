import {
  useState,
  useRef,
  useEffect,
  useId,
  type ReactNode,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { cx, useValue, clamp } from './internal.js'
import { stepIndex, boundedIndex, useDisplayEffect, styleVars, Arrow } from './precision.js'
import { position, useDimensions } from './surface.js'
import { reduced } from './physics.js'

export interface PageItem {
  id: string
  label: string
  content: ReactNode
}
interface Pagination {
  label: string
  items: readonly PageItem[]
  index?: number
  defaultIndex?: number
  onIndexChange?: (index: number) => void
  className?: string
}
export interface PageTurnProps extends Pagination {
  labels?: { previous: string; next: string }
  controls?: boolean
}
interface Leaf {
  from: number
  to: number
  amount: number
  drag: boolean
  returning?: boolean
}
export function PageTurn({
  label,
  items,
  index,
  defaultIndex = 0,
  onIndexChange,
  className,
  controls = true,
  labels = { previous: 'Previous page', next: 'Next page' },
}: PageTurnProps) {
  const [selected, set] = useValue(index, defaultIndex, onIndexChange)
  const i = boundedIndex(selected, items.length)
  const last = useRef(i)
  const [leaf, flip] = useState<Leaf | null>(null)
  const progress = useRef(0)
  const pointer = useRef<{ id: number; x: number; to: number; amount: number } | null>(null)
  useDisplayEffect(() => {
    const previous = last.current
    last.current = i
    if (previous === i) return
    pointer.current = null
    const amount = progress.current
    progress.current = 0
    if (reduced() || !items[previous] || typeof requestAnimationFrame !== 'function') {
      flip(null)
      return
    }
    flip({ from: previous, to: i, amount, drag: false })
    let next = 0
    const id = requestAnimationFrame(() => {
      next = requestAnimationFrame(() => flip((f) => (f && !f.drag ? { ...f, amount: 1 } : f)))
    })
    return () => {
      cancelAnimationFrame(id)
      cancelAnimationFrame(next)
    }
  }, [i])
  useEffect(() => {
    if (!leaf || leaf.drag) return
    const timer = setTimeout(() => {
      progress.current = 0
      flip(null)
    }, 580)
    return () => clearTimeout(timer)
  }, [leaf])
  function key(e: KeyboardEvent) {
    if (e.target !== e.currentTarget) return
    const n = stepIndex(e, i, items.length)
    if (n !== undefined) set(n)
  }
  function finish(e: PointerEvent) {
    const p = pointer.current
    if (!p || p.id !== e.pointerId) return
    pointer.current = null
    if (e.type === 'pointerup' && p.amount > 0.22 && p.to !== i) {
      progress.current = p.amount
      set(p.to)
    }
    flip((f) => (f?.drag ? { ...f, amount: 0, drag: false, returning: true } : f))
  }
  if (!items[i]) return null
  const top = leaf && items[leaf.from] && items[leaf.to] ? leaf : null
  const current = top && (top.drag || top.returning) ? top.to : i
  return (
    <div role="group" aria-label={label} className={cx('lu-book', className)}>
      <div
        className="lu-page-window"
        tabIndex={items.length > 1 ? 0 : -1}
        role="group"
        aria-label={items[i].label + ' · ' + (i + 1) + ' / ' + items.length}
        onKeyDown={key}
        onPointerDown={(e) => {
          if (
            items.length < 2 ||
            pointer.current ||
            e.button !== 0 ||
            e.defaultPrevented ||
            (e.target as Element).closest(
              'button,a,input,select,textarea,[data-no-turn],[role=button],[role=slider]',
            )
          )
            return
          e.currentTarget.setPointerCapture?.(e.pointerId)
          pointer.current = { id: e.pointerId, x: e.clientX, amount: 0, to: i }
          flip(null)
        }}
        onPointerMove={(e) => {
          const p = pointer.current
          if (!p || p.id !== e.pointerId) return
          const distance =
            (p.x - e.clientX) * (getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1)
          if (Math.abs(distance) < 5 && !p.amount) return
          p.to = boundedIndex(i + Math.sign(distance), items.length)
          p.amount = clamp(Math.abs(distance) / (e.currentTarget.clientWidth || 1), 0, 0.95)
          flip(p.to === i || reduced() ? null : { from: i, to: p.to, amount: p.amount, drag: true })
        }}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
      >
        <div key={'current:' + items[current].id} className="lu-page">
          {items[current].content}
        </div>
        {top && top.from !== current && (
          <div
            ref={(el) => {
              el?.setAttribute('inert', '')
            }}
            key={'leaf:' + items[top.from].id}
            aria-hidden="true"
            className="lu-page lu-leaf"
            data-forward={top.to > top.from}
            data-drag={top.drag}
            style={styleVars({ '--lu-fold': top.amount })}
            onTransitionEnd={(e) => {
              if (e.target === e.currentTarget && e.propertyName === 'transform' && !top.drag) flip(null)
            }}
          >
            {items[top.from].content}
          </div>
        )}
      </div>
      {controls && (
        <div className="lu-pages">
          <button
            type="button"
            aria-label={labels.previous}
            disabled={i === 0}
            onClick={() => set(i - 1)}
          >
            <Arrow direction="left" />
          </button>
          <span aria-live="polite" aria-atomic="true">
            {i + 1} / {items.length}
          </span>
          <button
            type="button"
            aria-label={labels.next}
            disabled={i === items.length - 1}
            onClick={() => set(i + 1)}
          >
            <Arrow direction="right" />
          </button>
        </div>
      )}
    </div>
  )
}

export interface FilmstripProps extends Pagination {
  size?: number
}
export function Filmstrip({
  label,
  items,
  index,
  defaultIndex = 0,
  onIndexChange,
  size = 54,
  className,
}: FilmstripProps) {
  const [value, update] = useValue(index, defaultIndex, onIndexChange)
  const i = boundedIndex(value, items.length)
  const root = useRef<HTMLDivElement>(null)
  const { width } = useDimensions(root)
  useDisplayEffect(() => {
    const list = root.current,
      button = list?.children[i] as HTMLButtonElement | undefined
    if (!list || !button) return
    list.scrollTo?.({
      left: button.offsetLeft + button.offsetWidth / 2 - list.clientWidth / 2,
      behavior: reduced() ? 'auto' : 'smooth',
    })
  }, [i, width, items.length, size])
  return (
    <div
      role="group"
      aria-label={label}
      className={cx('lu-strip', className)}
      ref={root}
      style={styleVars({ '--lu-thumb': clamp(size, 32, 140) + 'px' })}
    >
      {items.map((item, k) => (
        <button
          type="button"
          key={item.id}
          aria-label={item.label}
          aria-pressed={i === k}
          tabIndex={i === k ? 0 : -1}
          onClick={() => update(k)}
          onKeyDown={(e) => {
            const n = stepIndex(e, k, items.length)
            if (n === undefined) return
            update(n)
            ;(root.current?.children[n] as HTMLButtonElement)?.focus({ preventScroll: true })
          }}
        >
          {item.content}
        </button>
      ))}
    </div>
  )
}

export interface MagnifierProps {
  src: string
  alt: string
  label: string
  zoom?: number
  size?: number
  active?: boolean
  defaultActive?: boolean
  onActiveChange?: (visible: boolean) => void
  className?: string
}
export function Magnifier({
  src,
  alt,
  label,
  zoom = 2.4,
  size = 112,
  active,
  defaultActive = false,
  onActiveChange,
  className,
}: MagnifierProps) {
  const root = useRef<HTMLButtonElement>(null)
  const { width, height } = useDimensions(root)
  const [open, toggle] = useValue(active, defaultActive, onActiveChange)
  const [point, locate] = useState<readonly [number, number]>([0.5, 0.5])
  const pointer = useRef<{ id: number; start: readonly [number, number]; moved: boolean } | null>(null)
  const ignore = useRef(false)
  const diameter = Math.min(width || size, height || size, clamp(size, 40, 470))
  const factor = clamp(zoom, 1.15, 8)
  const X = point[0] * width,
    Y = point[1] * height
  function move(x: number, y: number) {
    locate([clamp(x, 0, 1), clamp(y, 0, 1)])
  }
  function end(e: PointerEvent<HTMLButtonElement>) {
    const p = pointer.current
    if (!p || p.id !== e.pointerId) return
    pointer.current = null
    if (e.type !== 'pointerup') locate(p.start)
    ignore.current = p.moved
  }
  return (
    <button
      type="button"
      ref={root}
      className={cx('lu-loupe', className)}
      aria-label={label}
      aria-pressed={open}
      onPointerDown={(e) => {
        if (e.button !== 0 || pointer.current) return
        pointer.current = { id: e.pointerId, start: point, moved: false }
        ignore.current = false
        e.currentTarget.setPointerCapture?.(e.pointerId)
        move(...position(e))
      }}
      onPointerMove={(e) => {
        if (!open || (pointer.current && pointer.current.id !== e.pointerId)) return
        if (pointer.current) pointer.current.moved = true
        move(...position(e))
      }}
      onPointerCancel={end}
      onPointerUp={end}
      onLostPointerCapture={end}
      onClick={(e) => {
        e.currentTarget.focus({ preventScroll: true })
        if (!ignore.current || !e.detail) toggle(!open)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.preventDefault()
          toggle(false)
          return
        }
        const [x, y] = point,
          step = e.shiftKey ? 0.16 : 0.04
        const keys: Record<string, number[]> = {
          ArrowUp: [x, y - step],
          ArrowDown: [x, y + step],
          ArrowLeft: [x - step, y],
          ArrowRight: [x + step, y],
          Home: [0.5, 0.5],
        }
        if (!Array.isArray(keys[e.key]) || e.metaKey || e.ctrlKey || e.altKey) return
        e.preventDefault()
        toggle(true)
        move(keys[e.key][0], keys[e.key][1])
      }}
    >
      <img src={src} alt={alt} draggable={false} />
      <span aria-hidden="true" style={{ width: diameter, height: diameter, left: X, top: Y }}>
        <img
          src={src}
          alt=""
          draggable={false}
          style={{
            width: width * factor,
            height: height * factor,
            left: diameter / 2 - X * factor,
            top: diameter / 2 - Y * factor,
          }}
        />
      </span>
    </button>
  )
}

export interface Hotspot {
  id: string
  x: number
  y: number
  label: string
  detail: ReactNode
}
export interface HotspotsProps {
  label: string
  children: ReactNode
  points: readonly Hotspot[]
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (id: string | null) => void
  className?: string
}
export function Hotspots({
  label,
  children,
  points,
  value,
  defaultValue = null,
  onValueChange,
  className,
}: HotspotsProps) {
  const [selected, choose] = useValue(value, defaultValue, onValueChange)
  const id = useId(),
    root = useRef<HTMLDivElement>(null)
  const current = points.find((p) => p.id === selected)
  return (
    <div
      role="group"
      aria-label={label}
      ref={root}
      className={cx('lu-spots', className)}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && current) {
          e.preventDefault()
          e.stopPropagation()
          choose(null)
          root.current?.querySelector<HTMLButtonElement>('.lu-pin[aria-expanded="true"]')?.focus()
        }
      }}
      onBlur={(e) => {
        if (current && !e.currentTarget.contains(e.relatedTarget)) choose(null)
      }}
    >
      {children}
      {points.map((p, i) => (
        <button
          type="button"
          key={p.id}
          className="lu-pin"
          aria-label={i + 1 + ' · ' + p.label}
          aria-expanded={p === current}
          aria-controls={p === current ? id : undefined}
          aria-describedby={p === current ? id : undefined}
          style={{
            left: 'clamp(15px,' + clamp(p.x, 0, 100) + '%,100% - 15px)',
            top: 'clamp(15px,' + clamp(p.y, 0, 100) + '%,100% - 15px)',
          }}
          // WebKit may focus the surrounding page instead, which loses Escape and
          // dismisses a pin before its second click can toggle it.
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => {
            e.currentTarget.focus({ preventScroll: true })
            choose(p === current ? null : p.id)
          }}
        >
          {i + 1}
        </button>
      ))}
      {current && (
        <div
          className="lu-callout"
          id={id}
          key={current.id}
          style={{
            left: 'clamp(0px, calc(' + clamp(current.x, 0, 100) + '% - 96px), max(0px, 100% - 192px))',
            ...(current.y > 50
              ? { bottom: Math.min(55, 100 - current.y + 14) + '%' }
              : { top: Math.min(55, current.y + 14) + '%' }),
          }}
        >
          <strong>{current.label}</strong>
          {current.detail}
        </div>
      )}
    </div>
  )
}
