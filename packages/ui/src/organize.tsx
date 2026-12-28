import { useEffect, useId, useRef, useState, type ReactNode, type PointerEvent } from 'react'
import { clamp, cx, useValue } from './internal.js'
import {
  Arrow,
  captureTarget,
  boundedIndex,
  stepIndex,
  styleVars,
  useDisplayEffect,
} from './precision.js'
import { reduced } from './physics.js'
import { Dialog } from './feedback.js'

export interface WeekStripProps {
  label: string
  value?: Date
  defaultValue?: Date
  onValueChange?: (date: Date) => void
  locale?: string
  weekStartsOn?: 0 | 1
  marks?: readonly Date[]
  labels?: { previous: string; next: string }
  className?: string
}
function noon(input: Date, offset = 0) {
  const date = Number.isFinite(input.getTime()) ? new Date(input) : new Date()
  date.setHours(12, 0, 0, 0)
  date.setDate(date.getDate() + offset)
  return date
}
export function WeekStrip({
  label,
  value,
  defaultValue,
  onValueChange,
  locale = 'zh-CN',
  weekStartsOn = 1,
  marks = [],
  labels,
  className,
}: WeekStripProps) {
  const [raw, change] = useValue(value, defaultValue ?? new Date(), onValueChange)
  const date = noon(raw),
    today = noon(new Date())
  const day = (date.getDay() + 7 - weekStartsOn) % 7
  const days = Array.from({ length: 7 }, (_, i) => noon(date, i - day))
  const dots = new Set(marks.map((d) => noon(d).getTime()))
  const zh = locale.startsWith('zh')
  const month = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' })
  const short = new Intl.DateTimeFormat(locale, { weekday: 'narrow' })
  const full = new Intl.DateTimeFormat(locale, { dateStyle: 'full' })
  const area = useRef<HTMLDivElement>(null),
    focus = useRef(false)
  const direction = useRef(1)
  useDisplayEffect(() => {
    if (focus.current) {
      area.current
        ?.querySelector<HTMLButtonElement>('button[aria-pressed=true]')
        ?.focus({ preventScroll: true })
      focus.current = false
    }
  }, [date.getTime()])
  function move(delta: number, keyboard = false) {
    if (!delta) return
    direction.current = Math.sign(delta)
    focus.current = keyboard
    change(noon(date, delta))
  }
  return (
    <div role="group" className={cx('lu-days', className)} aria-label={label}>
      <div className="lu-days-header">
        <button
          type="button"
          aria-label={labels?.previous ?? (zh ? '上一周' : 'Previous week')}
          onClick={() => move(-7)}
        >
          <Arrow direction="left" />
        </button>
        <strong aria-live="polite">{month.format(date)}</strong>
        <button
          type="button"
          aria-label={labels?.next ?? (zh ? '下一周' : 'Next week')}
          onClick={() => move(7)}
        >
          <Arrow direction="right" />
        </button>
      </div>
      <div ref={area} className="lu-days-track">
        <div
          key={days[0].getTime()}
          style={styleVars({ '--lu-day-col': day, '--lu-day-dir': direction.current })}
        >
          {days.map((d, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={i === day}
              tabIndex={i === day ? 0 : -1}
              aria-current={+d === +today ? 'date' : undefined}
              aria-description={full.format(d)}
              title={full.format(d)}
              onClick={() => move(i - day)}
              onKeyDown={(e) => {
                if (e.metaKey || e.altKey || e.ctrlKey) return
                const rtl = getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1
                const delta: Record<string, number> = {
                  ArrowLeft: -rtl,
                  ArrowRight: rtl,
                  PageUp: -7,
                  PageDown: 7,
                  ArrowUp: -7,
                  ArrowDown: 7,
                  Home: -day,
                  End: 6 - day,
                }
                if (typeof delta[e.key] !== 'number') return
                e.preventDefault()
                move(delta[e.key], true)
              }}
            >
              <span>{short.format(d)}</span>
              <b>{d.getDate()}</b>
              {dots.has(+d) && <i aria-hidden="true" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export interface BarChartProps {
  label: string
  data: readonly { label: string; value: number; color?: string }[]
  index?: number
  defaultIndex?: number
  onIndexChange?: (index: number) => void
  height?: number
  color?: string
  formatValue?: (value: number) => string
  className?: string
}
export function BarChart({
  label,
  data,
  index,
  defaultIndex,
  onIndexChange,
  height = 124,
  color,
  formatValue = String,
  className,
}: BarChartProps) {
  const [raw, change] = useValue(index, defaultIndex ?? data.length - 1, onIndexChange)
  const selected = boundedIndex(raw, data.length)
  if (!data.length) return null
  const values = data.map((item) => (Number.isFinite(item.value) ? item.value : 0))
  const min = Math.min(0, ...values),
    max = Math.max(0, ...values)
  const span = max - min || 1
  const baseline = (-min / span) * 100
  return (
    <div
      className={cx('lu-bars', className)}
      role="group"
      aria-label={label}
      style={styleVars({
        '--lu-bar-height': clamp(height, 58, 520) + 'px',
        '--lu-bar-color': color,
        '--lu-zero': baseline + '%',
      })}
      onKeyDown={(e) => {
        const next = stepIndex(e, selected, data.length)
        if (next !== undefined) {
          change(next)
          e.currentTarget.querySelectorAll('button')[next]?.focus({ preventScroll: true })
        }
      }}
    >
      {data.map((point, i) => {
        const fraction = (values[i] / span) * 100
        return (
          <button
            type="button"
            key={i}
            tabIndex={selected === i ? 0 : -1}
            aria-label={point.label + ', ' + formatValue(values[i])}
            aria-pressed={selected === i}
            onClick={() => change(i)}
          >
            <span style={styleVars({ '--lu-bar-ink': point.color ?? color })}>
              <i
                style={{
                  height: Math.abs(fraction) + '%',
                  bottom: baseline + Math.min(0, fraction) + '%',
                  transitionDelay: Math.min(i, 12) * 12 + 'ms',
                }}
              />
            </span>
            <small>{point.label}</small>
          </button>
        )
      })}
      <b
        aria-hidden="true"
        style={{ insetInlineStart: clamp(((selected + 0.5) / data.length) * 100, 10, 90) + '%' }}
      >
        {formatValue(values[selected])}
      </b>
    </div>
  )
}

export interface SwipeActionsProps {
  label: string
  children: ReactNode
  actions: readonly {
    id: string
    label: string
    icon?: ReactNode
    danger?: boolean
    disabled?: boolean
  }[]
  onAction: (id: string) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}
export function SwipeActions({
  label,
  children,
  actions,
  onAction,
  open,
  defaultOpen = false,
  onOpenChange,
  className,
}: SwipeActionsProps) {
  const [shown, toggle] = useValue(open, defaultOpen, onOpenChange)
  const [offset, track] = useState<number>()
  const root = useRef<HTMLDivElement>(null),
    button = useRef<HTMLButtonElement>(null),
    tray = useRef<HTMLDivElement>(null)
  const start = useRef<{
    x: number
    y: number
    id: number
    dir: number
    moving: boolean
    width: number
    offset: number
  } | null>(null)
  const suppress = useRef(false)
  const id = useId()
  useEffect(() => {
    if (!shown) return
    const outside = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) toggle(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [shown, toggle])
  function finish(e: PointerEvent) {
    const s = start.current
    if (!s || s.id !== e.pointerId) return
    start.current = null
    if (s.moving && e.type === 'pointerup') toggle(s.offset > s.width * 0.48)
    track(undefined)
  }
  const delta = offset !== undefined ? offset + 'px' : shown ? 'var(--lu-action-width)' : '0px'
  if (!actions.length) return <div className={className}>{children}</div>
  return (
    <div
      className={cx('lu-swipe', className)}
      ref={root}
      data-open={shown}
      data-moving={offset !== undefined}
      style={styleVars({
        '--lu-action-size': Math.min(actions.length, 4) * 72 + 'px',
        '--lu-shift': delta,
      })}
      onKeyDown={(e) => {
        if (shown && e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          toggle(false)
          button.current?.focus()
        }
      }}
      onBlur={(e) => {
        if (shown && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) toggle(false)
      }}
    >
      <div
        className="lu-swipe-page"
        onPointerDown={(e) => {
          if (e.button !== 0 || start.current) return
          captureTarget(e)
          suppress.current = false
          start.current = {
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            moving: false,
            dir: getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1,
            width: tray.current?.offsetWidth ?? 1,
            offset: 0,
          }
        }}
        onPointerMove={(e) => {
          const s = start.current
          if (!s || s.id !== e.pointerId) return
          const dx = (s.x - e.clientX) * s.dir
          if (!s.moving) {
            if (Math.abs(e.clientY - s.y) > Math.abs(dx) + 4) {
              start.current = null
              return
            }
            if (Math.abs(dx) < 7) return
            suppress.current = true
            s.moving = true
          }
          s.offset = clamp((shown ? s.width : 0) + dx, 0, s.width)
          track(s.offset)
        }}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
        onClickCapture={(e) => {
          if (suppress.current && e.detail !== 0) {
            e.stopPropagation()
            e.preventDefault()
            suppress.current = false
          }
        }}
      >
        <div>{children}</div>
        <button
          ref={button}
          type="button"
          aria-controls={id}
          aria-expanded={shown}
          aria-label={label}
          onClick={() => toggle(!shown)}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            {[4, 10, 16].map((x) => (
              <circle key={x} cx={x} cy="10" r="1.7" />
            ))}
          </svg>
        </button>
      </div>
      <div className="lu-action-tray" ref={tray} id={id} aria-hidden={!shown}>
        {actions.map((a) => (
          <button
            key={a.id}
            tabIndex={shown ? 0 : -1}
            type="button"
            data-danger={a.danger}
            disabled={!shown || a.disabled}
            onClick={() => {
              toggle(false)
              button.current?.focus({ preventScroll: true })
              onAction(a.id)
            }}
          >
            {a.icon}
            <span>{a.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export interface ReorderListProps {
  label: string
  items: readonly { id: string; label: string; content: ReactNode }[]
  onOrderChange: (ids: string[]) => void
  labels?: { up: string; down: string; move: string }
  className?: string
  disabled?: boolean
}
export function ReorderList({
  label,
  items,
  onOrderChange,
  labels = { move: 'Move', up: 'Move up', down: 'Move down' },
  disabled,
  className,
}: ReorderListProps) {
  const root = useRef<HTMLOListElement>(null)
  const [tools, show] = useState<string>()
  const [dragging, drag] = useState<string>()
  const gesture = useRef<{
    id: number
    item: string
    from: number
    to: number
    dy: number
    y: number
    nodes: HTMLLIElement[]
    tops: number[]
    centers: number[]
  } | null>(null)
  const suppress = useRef(false)
  const previous = useRef<Map<string, number> | undefined>(undefined)
  const order = JSON.stringify(items.map((it) => it.id))
  const [status, announce] = useState('')
  function rows() {
    return Array.from(root.current?.children ?? []) as HTMLLIElement[]
  }
  useDisplayEffect(() => {
    const list = rows()
    if (previous.current && !reduced()) {
      for (const row of list) {
        const top = previous.current.get(row.dataset.id!)
        if (top === undefined) continue
        const distance = top - row.getBoundingClientRect().top
        if (Math.abs(distance) > 0.5)
          row.animate?.(
            [{ transform: 'translateY(' + distance + 'px)' }, { transform: 'translateY(0)' }],
            { duration: 310, easing: 'cubic-bezier(.2, .9, .24, 1)' },
          )
      }
    }
    previous.current = undefined
    cancelDrag()
  }, [order, disabled])
  function cancelDrag() {
    const active = gesture.current
    if (!active) return
    active.nodes.forEach((row) => row.style.removeProperty('transform'))
    gesture.current = null
    suppress.current = true
    drag(undefined)
  }
  // A pointer press on a button doesn't always take keyboard focus in WebKit.
  useDisplayEffect(() => {
    if (dragging === undefined) return
    function cancelOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || !gesture.current) return
      event.preventDefault()
      event.stopPropagation()
      cancelDrag()
      show(undefined)
    }
    window.addEventListener('keydown', cancelOnEscape, true)
    window.addEventListener('blur', cancelDrag)
    return () => {
      window.removeEventListener('keydown', cancelOnEscape, true)
      window.removeEventListener('blur', cancelDrag)
    }
  }, [dragging])
  function move(from: number, to: number, scenes?: Map<string, number>) {
    if (from === to || disabled || !items[from] || !items[to]) return
    const next = items.map((it) => it.id)
    next.splice(to, 0, ...next.splice(from, 1))
    previous.current = scenes ?? measure(rows())
    announce(items[from].label + ' · ' + (to + 1) + ' / ' + next.length)
    onOrderChange(next)
  }
  function measure(nodes: HTMLLIElement[]) {
    return new Map(nodes.map((row) => [row.dataset.id!, row.getBoundingClientRect().top]))
  }
  function done(e: PointerEvent) {
    const s = gesture.current
    if (!s || s.id !== e.pointerId) return
    gesture.current = null
    const snapshot = measure(s.nodes)
    s.nodes.forEach((row) => row.style.removeProperty('transform'))
    drag(undefined)
    if (e.type === 'pointerup' && suppress.current) move(s.from, s.to, snapshot)
  }
  return (
    <div className={cx('lu-reorder', className)}>
      <ol aria-label={label} ref={root}>
        {items.map((it, index) => (
          <li key={it.id} data-id={it.id} data-moving={dragging === it.id}>
            <div>{it.content}</div>
            {tools === it.id && !disabled && (
              <div className="lu-sort-actions">
                <button
                  type="button"
                  aria-label={labels.up + ' ' + it.label}
                  disabled={!index}
                  onClick={() => move(index, index - 1)}
                >
                  <Arrow direction="up" />
                </button>
                <button
                  type="button"
                  aria-label={labels.down + ' ' + it.label}
                  disabled={index === items.length - 1}
                  onClick={() => move(index, index + 1)}
                >
                  <Arrow direction="down" />
                </button>
              </div>
            )}
            <button
              type="button"
              className="lu-reorder-handle"
              aria-label={labels.move + ' ' + it.label}
              disabled={disabled || items.length < 2}
              aria-expanded={tools === it.id}
              onClick={(e) => {
                if (!suppress.current || e.detail === 0) show(tools === it.id ? undefined : it.id)
              }}
              onPointerDown={(e) => {
                if (disabled || items.length < 2 || e.button !== 0 || gesture.current) return
                const nodes = rows(),
                  rects = nodes.map((n) => n.getBoundingClientRect())
                suppress.current = false
                e.currentTarget.setPointerCapture?.(e.pointerId)
                gesture.current = {
                  id: e.pointerId,
                  item: it.id,
                  from: index,
                  to: index,
                  dy: 0,
                  y: e.clientY,
                  nodes,
                  tops: rects.map((r) => r.top),
                  centers: rects.map((r) => r.top + r.height / 2),
                }
              }}
              onPointerMove={(e) => {
                const s = gesture.current
                if (!s || s.id !== e.pointerId || disabled) return
                s.dy = e.clientY - s.y
                if (!suppress.current && Math.abs(s.dy) < 4) return
                suppress.current = true
                drag(s.item)
                const center = s.centers[s.from] + s.dy
                s.to = clamp(
                  s.from +
                    s.centers.filter((v, j) => j > s.from && v < center).length -
                    s.centers.filter((v, j) => j < s.from && v > center).length,
                  0,
                  s.nodes.length - 1,
                )
                const height =
                  s.nodes[s.from].offsetHeight + (parseFloat(getComputedStyle(root.current!).rowGap) || 0)
                s.nodes.forEach((node, j) => {
                  const offset =
                    j === s.from
                      ? clamp(
                          s.dy,
                          s.tops[0] - s.tops[s.from],
                          s.tops[s.tops.length - 1] - s.tops[s.from],
                        )
                      : j > s.from && j <= s.to
                        ? -height
                        : j < s.from && j >= s.to
                          ? height
                          : 0
                  node.style.transform = 'translateY(' + offset + 'px)'
                })
              }}
              onPointerUp={done}
              onPointerCancel={done}
              onLostPointerCapture={done}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  cancelDrag()
                  show(undefined)
                  return
                }
                const target = stepIndex(e, index, items.length, true)
                if (target !== undefined) move(index, target)
              }}
            >
              <svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true" fill="currentColor">
                {[5, 11, 17].flatMap((y) =>
                  [6, 12].map((x) => <circle key={x + '-' + y} cx={x} cy={y} r="1.45" />),
                )}
              </svg>
            </button>
          </li>
        ))}
      </ol>
      <span role="status" className="lu-screen-only">
        {status}
      </span>
    </div>
  )
}

export interface CommandItem {
  id: string
  label: string
  icon?: ReactNode
  keywords?: readonly string[]
  hint?: string
  disabled?: boolean
}
export interface CommandPaletteProps {
  title: string
  open: boolean
  onOpenChange: (open: boolean) => void
  commands: readonly CommandItem[]
  onSelect: (id: string) => void
  placeholder?: string
  empty?: string
  closeLabel?: string
  className?: string
}
export function CommandPalette({
  title,
  open,
  onOpenChange,
  commands,
  onSelect,
  placeholder = 'Search commands',
  empty = 'No matches',
  closeLabel = 'Close',
  className,
}: CommandPaletteProps) {
  const [query, search] = useState(''),
    [at, highlight] = useState(0)
  const input = useRef<HTMLInputElement>(null),
    list = useRef<HTMLDivElement>(null)
  const id = useId()
  const tokens = query.trim().toLowerCase().split(/\s+/)
  const filtered = commands.filter((item) => {
    const hay = [item.label, ...(item.keywords ?? [])].join(' ').toLowerCase()
    return tokens.every((part) => hay.includes(part))
  })
  const enabled = filtered.filter((it) => !it.disabled)
  const current = enabled[boundedIndex(at, enabled.length)]
  const active = filtered.indexOf(current)
  useEffect(() => {
    if (open) input.current?.focus()
    else {
      search('')
      highlight(0)
    }
  }, [open])
  useEffect(() => {
    if (open && active >= 0) list.current?.children[active]?.scrollIntoView?.({ block: 'nearest' })
  }, [open, active, query])
  function select(item?: CommandItem) {
    if (!item || item.disabled) return
    onOpenChange(false)
    onSelect(item.id)
  }
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      className={cx('lu-commands', className)}
      closeLabel={closeLabel}
    >
      <input
        type="search"
        ref={input}
        role="combobox"
        aria-label={placeholder}
        autoComplete="off"
        aria-expanded="true"
        aria-controls={id}
        aria-autocomplete="list"
        aria-activedescendant={active < 0 ? undefined : id + '-' + active}
        placeholder={placeholder}
        value={query}
        onChange={(e) => {
          search(e.target.value)
          highlight(0)
        }}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
          if (e.key === 'Enter') {
            e.preventDefault()
            select(current)
          }
          if (e.key === 'Escape') {
            e.preventDefault()
            e.stopPropagation()
            onOpenChange(false)
          }
          if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && enabled.length) {
            e.preventDefault()
            const next = boundedIndex(at, enabled.length) + (e.key === 'ArrowDown' ? 1 : -1)
            highlight((next + enabled.length) % enabled.length)
          }
        }}
      />
      <div className="lu-command-list" id={id} role="listbox" ref={list} aria-label={title}>
        {filtered.map((item, i) => (
          <div
            key={item.id}
            id={id + '-' + i}
            role="option"
            aria-selected={item === current}
            aria-disabled={!!item.disabled}
            onPointerMove={(e) => {
              if (!item.disabled && e.pointerType === 'mouse') highlight(enabled.indexOf(item))
            }}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => select(item)}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.hint && <small>{item.hint}</small>}
          </div>
        ))}
      </div>
      {!filtered.length && <p role="status">{empty}</p>}
    </Dialog>
  )
}
