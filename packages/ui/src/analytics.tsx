import { useEffect, useState, useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { clamp, cx, useValue } from './internal.js'
import { useDisplayEffect } from './precision.js'
import { useMotionVisible, wrap } from './surface.js'
import { reduced } from './physics.js'

interface ChartSelection {
  label: string
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  formatValue?: (value: number) => string
  disabled?: boolean
  className?: string
}
function positive(n: number) {
  return n > 0 && Number.isFinite(n) ? n : 0
}
const accents = ['#0d9986', '#6176ea', '#fea95c', '#ad70ce', '#3e98ec', '#e16575']
function choice(
  id: string,
  current: string,
  change: (s: string) => void,
  disabled: boolean | undefined,
  label: string,
) {
  return {
    tabIndex: disabled ? -1 : 0,
    role: 'button',
    'aria-disabled': disabled,
    'aria-pressed': id === current,
    'aria-label': label,
    onClick: () => {
      if (!disabled) change(id)
    },
    onKeyDown: (e: KeyboardEvent) => {
      if (!disabled && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault()
        change(id)
      }
    },
  }
}
export interface SankeyLink {
  id: string
  source: string
  target: string
  value: number
  color?: string
  targetColor?: string
}
export interface SankeyProps extends ChartSelection {
  links: readonly SankeyLink[]
  paused?: boolean
}
export function Sankey({
  label,
  links,
  value,
  defaultValue = '',
  onValueChange,
  disabled,
  formatValue = String,
  paused = false,
  className,
}: SankeyProps) {
  const good = links.filter((link) => positive(link.value))
  const [selected, change] = useValue(value, defaultValue, onValueChange)
  const active = good.some((d) => d.id === selected) ? selected : ''
  const total = good.reduce((sum, link) => sum + link.value, 0)
  const root = useRef<SVGSVGElement>(null),
    live = useMotionVisible(root, !paused)
  const id = 'flow' + useId().replace(/:/g, '')
  const sources = Array.from(new Set(good.map((link) => link.source))),
    targets = Array.from(new Set(good.map((link) => link.target)))
  const rows = Math.max(sources.length, targets.length)
  const height = 110 + rows * 24,
    gap = 24,
    unit = 110 / (total || 1)
  function nodes(keys: string[], side: 'source' | 'target') {
    let y = gap / 2 + ((rows - keys.length) * gap) / 2
    return keys.map((key, i) => {
      const items = good.filter((link) => link[side] === key)
      const h = items.reduce((sum, d) => sum + d.value * unit, 0)
      const item = {
        key,
        y,
        h,
        next: y,
        color:
          (side === 'target' ? items[0].targetColor : items[0].color) ??
          accents[(i + (side === 'target' ? 1 : 0)) % accents.length],
      }
      y += h + gap
      return item
    })
  }
  const left = nodes(sources, 'source'),
    right = nodes(targets, 'target')
  return (
    <svg
      viewBox={'0 0 420 ' + height}
      ref={root}
      className={cx('lu-sankey', className)}
      role="group"
      aria-label={label}
    >
      {good.map((d, i) => {
        const a = left[sources.indexOf(d.source)],
          b = right[targets.indexOf(d.target)]
        const h = d.value * unit,
          y1 = a.next,
          y2 = b.next
        a.next += h
        b.next += h
        const mid =
          'M95 ' + (y1 + h / 2) + 'C207 ' + (y1 + h / 2) + ' 213 ' + (y2 + h / 2) + ' 325 ' + (y2 + h / 2)
        const ribbon =
          'M95 ' +
          y1 +
          'C207 ' +
          y1 +
          ' 213 ' +
          y2 +
          ' 325 ' +
          y2 +
          'v' +
          h +
          ' C213 ' +
          (y2 + h) +
          ' 207 ' +
          (y1 + h) +
          ' 95 ' +
          (y1 + h) +
          'Z'
        const color = id + i
        return (
          <g
            key={d.id}
            data-muted={!!active && active !== d.id}
            className="lu-ribbon"
            {...choice(
              d.id,
              active,
              change,
              disabled,
              d.source + ' → ' + d.target + ' · ' + formatValue(d.value),
            )}
          >
            <defs>
              <linearGradient id={color}>
                <stop stopColor={d.color ?? a.color} />
                <stop offset="1" stopColor={d.targetColor ?? b.color} />
              </linearGradient>
            </defs>
            <path d={ribbon} fill={'url(#' + color + ')'} />
            {live && h > 4 && (
              <path
                d={mid}
                className="lu-sankey-light"
                stroke="white"
                strokeLinecap="round"
                strokeWidth={Math.min(2, h / 5)}
                fill="none"
                strokeDasharray="7 43"
                style={{ animationDelay: -0.24 * i + 's' }}
              />
            )}
          </g>
        )
      })}
      {[left, right].map((list, side) =>
        list.map((n) => (
          <g key={side + n.key} aria-hidden="true">
            <rect
              x={side ? 325 : 88}
              width="7"
              rx={Math.min(3, n.h / 2)}
              y={n.y}
              height={n.h}
              fill={n.color}
            />
            <text
              textAnchor={side ? 'start' : 'end'}
              x={side ? 340 : 80}
              y={n.y + n.h / 2 + 4}
              fill="currentColor"
              fontSize="14"
              textLength={
                Array.from(n.key).reduce((len, char) => len + (char.charCodeAt(0) > 255 ? 14 : 8.6), 0) >
                76
                  ? 76
                  : undefined
              }
              lengthAdjust="spacingAndGlyphs"
            >
              {n.key}
            </text>
          </g>
        )),
      )}
    </svg>
  )
}

export interface DonutSlice {
  id: string
  label: string
  value: number
  color?: string
}
export interface DonutChartProps extends ChartSelection {
  data: readonly DonutSlice[]
  center?: ReactNode
  thickness?: number
  gap?: number
}
export function DonutChart({
  label,
  data,
  center,
  thickness = 16,
  gap = 1.1,
  value,
  defaultValue = '',
  onValueChange,
  disabled,
  formatValue = String,
  className,
}: DonutChartProps) {
  const [selected, change] = useValue(value, defaultValue, onValueChange)
  const slices = data.filter((s) => positive(s.value))
  const total = slices.reduce((sum, d) => sum + d.value, 0)
  const active = slices.find((d) => d.id === selected)
  const width = clamp(thickness, 3, 32)
  let start = 0
  return (
    <div className={cx('lu-donut', className)} role="group" aria-label={label}>
      <svg viewBox="-64 -64 128 128" fill="none">
        {!total && <circle r="45" stroke="var(--lu-line)" strokeWidth={width} />}
        {slices.map((d, i) => {
          const length = (d.value / total) * 100
          const margin = slices.length === 1 ? 0 : clamp(gap, 0, Math.min(length * 0.4, 8))
          const offset = start + margin / 2
          start += length
          return (
            <circle
              key={d.id}
              r="45"
              pathLength={100}
              transform="rotate(-90)"
              stroke={d.color ?? accents[i % accents.length]}
              strokeDasharray={length - margin + ' ' + (100 - length + margin)}
              strokeDashoffset={-offset}
              strokeWidth={d === active ? width + 4 : width}
              opacity={active && active !== d ? 0.65 : 1}
              {...choice(
                d.id,
                active?.id ?? '',
                change,
                disabled,
                d.label + ' · ' + formatValue(d.value),
              )}
            />
          )
        })}
      </svg>
      <span className="lu-donut-center">
        {center ?? (
          <>
            <strong>{formatValue(active?.value ?? total)}</strong>
            {active?.label}
          </>
        )}
      </span>
    </div>
  )
}

export interface DataColumn<Row> {
  key: string
  label: string
  value: (row: Row) => string | number
  render?: (row: Row) => ReactNode
  sortable?: boolean
  align?: 'start' | 'center' | 'end'
}
export interface DataSort {
  key: string
  direction: 'asc' | 'desc'
}
export interface DataTableProps<Row> {
  label: string
  columns: readonly DataColumn<Row>[]
  rows: readonly Row[]
  rowKey: (row: Row) => string
  sort?: DataSort
  defaultSort?: DataSort
  onSortChange?: (sort: DataSort) => void
  empty?: ReactNode
  className?: string
}
export function DataTable<Row>({
  label,
  columns,
  rows,
  rowKey,
  sort,
  defaultSort,
  onSortChange,
  empty = '—',
  className,
}: DataTableProps<Row>) {
  const [order, update] = useValue<DataSort | undefined>(sort, defaultSort, (next) => {
    if (next) onSortChange?.(next)
  })
  const by = columns.find((c) => c.key === order?.key && c.sortable !== false)
  const ordered = by
    ? rows.slice().sort((a, b) => {
        const av = by.value(a),
          bv = by.value(b)
        const n =
          typeof av === 'number' && typeof bv === 'number'
            ? av - bv
            : String(av).localeCompare(String(bv), 'en', { numeric: true })
        return order?.direction === 'desc' ? -n : n
      })
    : rows
  const body = useRef<HTMLTableSectionElement>(null)
  const previous = useRef(new Map<string, number>())
  useDisplayEffect(() => {
    const next = new Map<string, number>()
    for (const row of Array.from(body.current?.rows ?? [])) {
      const id = row.dataset.key!
      const y = row.offsetTop
      const from = previous.current.get(id)
      if (from !== undefined && y !== from && !reduced())
        row.animate?.(
          [{ transform: 'translateY(' + (from - y) + 'px)' }, { transform: 'translateY(0)' }],
          { duration: 365, easing: 'cubic-bezier(.2,.9,.3,1)' },
        )
      next.set(id, y)
    }
    previous.current = next
  })
  return (
    <div className={cx('lu-data', className)} tabIndex={0} role="region" aria-label={label}>
      <table aria-label={label}>
        <thead>
          <tr>
            {columns.map((c) => {
              const sorted = by === c,
                desc = sorted && order?.direction === 'desc'
              return (
                <th
                  key={c.key}
                  scope="col"
                  style={{ textAlign: c.align }}
                  aria-sort={sorted ? (desc ? 'descending' : 'ascending') : undefined}
                >
                  {c.sortable === false ? (
                    c.label
                  ) : (
                    <button
                      type="button"
                      onClick={() => update({ key: c.key, direction: sorted && !desc ? 'desc' : 'asc' })}
                    >
                      {c.label}
                      <span aria-hidden="true">{sorted ? (desc ? '↓' : '↑') : '↕'}</span>
                    </button>
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody ref={body}>
          {ordered.map((row) => (
            <tr key={rowKey(row)} data-key={rowKey(row)}>
              {columns.map((c) => (
                <td key={c.key} style={{ textAlign: c.align }}>
                  {c.render ? c.render(row) : c.value(row)}
                </td>
              ))}
            </tr>
          ))}
          {!rows.length && (
            <tr>
              <td colSpan={Math.max(1, columns.length)}>{empty}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export interface ComboOption {
  value: string
  label: string
  keywords?: readonly string[]
  disabled?: boolean
}
export interface ComboboxProps {
  label: string
  items: readonly ComboOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  emptyLabel?: string
  disabled?: boolean
  className?: string
}
export function Combobox({
  label,
  items,
  value,
  defaultValue = '',
  onValueChange,
  placeholder,
  emptyLabel = 'No results',
  disabled,
  className,
}: ComboboxProps) {
  const [current, update] = useValue(value, defaultValue, onValueChange)
  const [query, search] = useState<string | null>(null)
  const [hot, move] = useState<string | null>(null)
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const composing = useRef(false)
  const open = query !== null && !disabled
  const selected = items.find((i) => i.value === current)
  const needle = query?.toLowerCase().trim() ?? ''
  const matches = items.filter((o) =>
    [o.label, ...(o.keywords ?? [])].some((s) => s.toLowerCase().includes(needle)),
  )
  const enabled = matches.filter((o) => !o.disabled)
  const active = enabled.find((o) => o.value === hot) ?? enabled[0]
  const index = matches.indexOf(active)
  function close() {
    search(null)
    move(null)
  }
  function show() {
    search('')
    move(current)
  }
  function commit(item: ComboOption) {
    if (disabled || item.disabled) return
    update(item.value)
    close()
  }
  function key(e: KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing || composing.current || e.nativeEvent.keyCode === 229) return
    if (e.key === 'Escape' && open) {
      e.preventDefault()
      e.stopPropagation()
      close()
    }
    if (e.key === 'Enter' && open) {
      e.preventDefault()
      if (active) commit(active)
    }
    if (e.key === 'Tab') close()
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) {
        show()
        if (!selected) move((e.key === 'ArrowUp' ? enabled.at(-1) : enabled[0])?.value ?? null)
        return
      }
      move(
        enabled[wrap(enabled.indexOf(active) + (e.key === 'ArrowDown' ? 1 : -1), enabled.length)]
          ?.value ?? null,
      )
    }
  }
  useEffect(() => {
    if (disabled) close()
  }, [disabled])
  useDisplayEffect(() => {
    const el = list.current,
      anchor = input.current
    if (!el || !anchor || !open || !el.showPopover) return
    el.showPopover()
    function position() {
      if (!el || !anchor) return
      const r = anchor.getBoundingClientRect()
      const up = innerHeight - r.bottom < 180 && r.top > innerHeight - r.bottom
      Object.assign(el.style, {
        width: r.width + 'px',
        left: r.left + 'px',
        top: up ? 'auto' : r.bottom + 5 + 'px',
        bottom: up ? innerHeight - r.top + 5 + 'px' : 'auto',
        maxHeight: Math.max(60, Math.min(240, (up ? r.top : innerHeight - r.bottom) - 12)) + 'px',
      })
    }
    position()
    window.addEventListener('resize', position)
    window.addEventListener('scroll', position, true)
    return () => {
      el.hidePopover?.()
      window.removeEventListener('resize', position)
      window.removeEventListener('scroll', position, true)
    }
  }, [open])
  useDisplayEffect(() => {
    if (open) list.current?.children[index]?.scrollIntoView?.({ block: 'nearest' })
  }, [open, index, needle])
  return (
    <div className={cx('lu-combo', className)}>
      <input
        ref={input}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-label={label}
        aria-controls={id}
        aria-expanded={open}
        aria-activedescendant={open && active ? id + '-' + index : undefined}
        disabled={disabled}
        placeholder={open ? (selected?.label ?? placeholder) : placeholder}
        value={query ?? selected?.label ?? ''}
        onFocus={show}
        onClick={() => {
          if (!open) show()
        }}
        onBlur={() => {
          composing.current = false
          close()
        }}
        onCompositionStart={() => {
          composing.current = true
        }}
        onCompositionEnd={() => {
          composing.current = false
        }}
        onChange={(e) => {
          search(e.target.value)
          move(null)
        }}
        onKeyDown={key}
      />
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
        <path d="m3 6 5 5 5-5" stroke="currentColor" strokeWidth="1.8" fill="none" />
      </svg>
      <ul
        ref={list}
        popover="manual"
        role="listbox"
        id={id}
        aria-label={label}
        hidden={!open}
        className="lu-combo-list"
        onMouseDown={(e) => e.preventDefault()}
      >
        {open &&
          matches.map((item, i) => (
            <li
              role="option"
              key={item.value}
              id={id + '-' + i}
              aria-disabled={item.disabled}
              data-active={active === item}
              aria-selected={current === item.value}
              onClick={() => commit(item)}
            >
              {item.label}
              {current === item.value && <span aria-hidden="true">✓</span>}
            </li>
          ))}
        {open && !matches.length && (
          <li role="option" aria-selected="false" aria-disabled="true">
            {emptyLabel}
          </li>
        )}
      </ul>
    </div>
  )
}
