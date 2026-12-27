import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { cx, useValue } from './internal.js'

export interface CalendarProps {
  value?: Date
  defaultValue?: Date
  onValueChange?: (date: Date) => void
  weekStartsOn?: 0 | 1
  locale?: string
  className?: string
  labels?: { previous: string; next: string; today: string }
}

// Local noon avoids UTC offsets and most midnight DST changes. Never mutate caller-owned dates.
function day(date: Date, delta = 0) {
  const copy = new Date(date)
  copy.setHours(12, 0, 0, 0)
  copy.setDate(copy.getDate() + delta)
  return copy
}
function month(date: Date, delta: number) {
  const target = day(date)
  target.setDate(1)
  target.setMonth(target.getMonth() + delta)
  const last = new Date(target)
  last.setMonth(last.getMonth() + 1, 0)
  target.setDate(Math.min(last.getDate(), date.getDate()))
  return target
}
const valid = (d?: Date): d is Date => !!d && Number.isFinite(d.getTime())

export function Calendar({
  value,
  defaultValue,
  onValueChange,
  weekStartsOn = 1,
  locale = 'zh-CN',
  className,
  labels,
}: CalendarProps) {
  const id = useId()
  const today = day(new Date())
  const [selection, update] = useValue(value, valid(defaultValue) ? defaultValue : today, onValueChange)
  const selected = valid(selection) ? day(selection) : today
  const selectedTime = selected.getTime()
  const [cursor, setCursor] = useState(selected)
  const grid = useRef<HTMLDivElement>(null)
  const moveFocus = useRef(false)
  useEffect(() => {
    setCursor(new Date(selectedTime))
  }, [selectedTime])
  useEffect(() => {
    if (moveFocus.current) {
      grid.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus()
      moveFocus.current = false
    }
  }, [cursor])

  const first = day(cursor, 1 - cursor.getDate())
  const offset = (first.getDay() - weekStartsOn + 7) % 7
  const count = day(month(first, 1), -1).getDate()
  const weekdays = new Intl.DateTimeFormat(locale, { weekday: 'narrow' })
  const formatter = new Intl.DateTimeFormat(locale, { dateStyle: 'full' })
  const text =
    labels ??
    (locale.startsWith('zh')
      ? { previous: '上个月', next: '下个月', today: '回到今天' }
      : { previous: 'Previous month', next: 'Next month', today: 'Today' })
  const title = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(cursor)
  function navigate(e: KeyboardEvent<HTMLButtonElement>, date: Date) {
    const col = (date.getDay() - weekStartsOn + 7) % 7
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl'
    let next: Date
    switch (e.key) {
      case 'ArrowLeft':
        next = day(date, rtl ? 1 : -1)
        break
      case 'ArrowRight':
        next = day(date, rtl ? -1 : 1)
        break
      case 'ArrowUp':
        next = day(date, -7)
        break
      case 'ArrowDown':
        next = day(date, 7)
        break
      case 'Home':
        next = day(date, -col)
        break
      case 'End':
        next = day(date, 6 - col)
        break
      case 'PageUp':
        next = month(date, e.shiftKey ? -12 : -1)
        break
      case 'PageDown':
        next = month(date, e.shiftKey ? 12 : 1)
        break
      default:
        return
    }
    e.preventDefault()
    moveFocus.current = true
    setCursor(next)
  }
  function choose(date: Date) {
    setCursor(date)
    if (date.getTime() !== selectedTime) update(day(date))
  }
  return (
    <div className={cx('lu-calendar', className)}>
      <div className="lu-calendar-header">
        <button
          type="button"
          aria-label={title + ' · ' + text.today}
          title={text.today}
          onClick={() => choose(today)}
        >
          <span id={id} aria-live="polite">
            {title}
          </span>
        </button>
        {[-1, 1].map((delta) => (
          <button
            key={delta}
            type="button"
            aria-label={delta < 0 ? text.previous : text.next}
            onClick={() => setCursor(month(cursor, delta))}
          >
            <svg width="16" height="16" aria-hidden="true" viewBox="0 0 16 16" fill="none">
              <path
                d={delta < 0 ? 'm10.5 3-5 5 5 5' : 'm5.5 3 5 5-5 5'}
                strokeWidth="1.8"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ))}
      </div>
      <div ref={grid} role="grid" aria-labelledby={id}>
        <div role="row">
          {Array.from({ length: 7 }, (_, i) => (
            <span key={i} role="columnheader">
              {weekdays.format(day(first, i - offset))}
            </span>
          ))}
        </div>
        {Array.from({ length: Math.ceil((offset + count) / 7) }, (_, r) => (
          <div role="row" key={r}>
            {Array.from({ length: 7 }, (_, c) => {
              const n = r * 7 + c - offset + 1
              if (n < 1 || n > count) return <span role="gridcell" key={c} />
              const date = day(first, n - 1)
              const active = selectedTime === date.getTime()
              return (
                <span role="gridcell" key={c} aria-selected={active}>
                  <button
                    type="button"
                    tabIndex={cursor.getDate() === n ? 0 : -1}
                    aria-label={formatter.format(date)}
                    aria-current={today.getTime() === date.getTime() ? 'date' : undefined}
                    onKeyDown={(e) => navigate(e, date)}
                    onClick={() => choose(date)}
                  >
                    {n}
                  </button>
                </span>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
