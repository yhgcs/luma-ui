import { useState, useEffect, useLayoutEffect, useRef, useId } from 'react'
import type { ReactNode, CSSProperties, PointerEvent } from 'react'
import { clamp, cx, useValue } from './internal.js'
import { reduced } from './physics.js'

const useDisplayEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
export interface DockProps {
  label: string
  items: readonly { label: string; icon: ReactNode; value: string; disabled?: boolean }[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  magnification?: number
  className?: string
}
export function Dock({
  items,
  label,
  value,
  defaultValue,
  onValueChange,
  magnification = 0.46,
  className,
}: DockProps) {
  const [selected, select] = useValue(
    value,
    defaultValue ?? items.find((it) => !it.disabled)?.value ?? '',
    onValueChange,
  )
  const root = useRef<HTMLDivElement>(null)
  const available = items.flatMap((it, i) => (it.disabled ? [] : [i]))
  const active = available.find((i) => items[i].value === selected) ?? available[0]
  const [focus, setFocus] = useState<number>()
  function size(x?: number) {
    if (!root.current) return
    const amt = clamp(magnification, 0, 0.82)
    const items = Array.from(root.current.querySelectorAll('button'))
    const boxes = items.map((item) => item.getBoundingClientRect())
    const zoom = boxes.map((b) => {
      const distance =
        x == null ? 1 : Math.min(1, Math.abs(x - b.left - b.width / 2) / Math.max(1, b.width * 2))
      return (0.5 + 0.5 * Math.cos(Math.PI * distance)) * amt
    })
    // Shift neighbouring icons away from the enlarged centre without moving their hit targets.
    let before = 0
    const extra = zoom.map((n, i) => Math.max(0, n * (boxes[i].width - 8) - 6))
    const total = extra.reduce((sum, n) => sum + n, 0)
    const direction = getComputedStyle(root.current).direction === 'rtl' ? -1 : 1
    items.forEach((item, i) => {
      item.style.setProperty('--lu-pop', String(zoom[i]))
      item.style.setProperty('--lu-shift', direction * (before + (extra[i] - total) / 2) + 'px')
      before += extra[i]
    })
  }
  return (
    <div
      className={cx('lu-dock', className)}
      role="toolbar"
      aria-label={label}
      ref={root}
      onPointerMove={(e) => {
        if (e.pointerType !== 'touch' && !reduced()) size(e.clientX)
      }}
      onPointerLeave={() => size()}
      onPointerCancel={() => size()}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          size()
          setFocus(undefined)
        }
      }}
    >
      {items.map((item, i) => (
        <button
          key={item.value}
          type="button"
          title={item.label}
          aria-label={item.label}
          aria-pressed={active === i}
          tabIndex={(focus !== undefined && available.includes(focus) ? focus : active) === i ? 0 : -1}
          disabled={item.disabled}
          onKeyDown={(e) => {
            const cur = available.indexOf(i)
            const rtl = getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1
            const offset: Record<string, number> = {
              Home: 0,
              End: available.length - 1,
              ArrowLeft: cur - rtl,
              ArrowRight: cur + rtl,
            }
            if (typeof offset[e.key] !== 'number' || !available.length) return
            e.preventDefault()
            const target = available[(offset[e.key] + available.length) % available.length]
            ;(root.current?.children[target] as HTMLButtonElement | undefined)?.focus()
          }}
          onFocus={(e) => {
            setFocus(i)
            if (reduced()) return
            const b = e.currentTarget.getBoundingClientRect()
            size(b.left + b.width / 2)
          }}
          onClick={() => select(item.value)}
        >
          <span className="lu-dock-icon" aria-hidden="true">
            {item.icon}
          </span>
        </button>
      ))}
    </div>
  )
}

export interface StepsProps {
  label: string
  items: readonly string[]
  current: number
  onStepChange?: (index: number) => void
  className?: string
}
export function Steps({ label, items, current, onStepChange, className }: StepsProps) {
  const at = Math.floor(clamp(current, 0, items.length - 1))
  return (
    <ol className={cx('lu-step-bar', className)} aria-label={label}>
      {items.map((text, i) => {
        const node = (
          <>
            <span className="lu-step-point" aria-hidden="true">
              {at > i ? (
                <svg width="16" height="16" fill="none" viewBox="0 0 16 16">
                  <path
                    d="m2.8 8.2 3.5 3.5 7-7"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                i + 1
              )}
            </span>
            <span>{text}</span>
          </>
        )
        return (
          <li
            key={i}
            className={cx(i < at && 'lu-step-done', i === at && 'lu-step-here')}
            aria-current={i === at ? 'step' : undefined}
          >
            {i < at && onStepChange ? (
              <button type="button" onClick={() => onStepChange(i)}>
                {node}
              </button>
            ) : (
              <div>{node}</div>
            )}
          </li>
        )
      })}
    </ol>
  )
}

export interface ActionMenuProps {
  label: string
  trigger: ReactNode
  items: readonly {
    value: string
    label: string
    icon?: ReactNode
    disabled?: boolean
    danger?: boolean
  }[]
  onSelect: (value: string) => void
  align?: 'start' | 'end'
  className?: string
  disabled?: boolean
}

export function ActionMenu({
  label,
  trigger,
  items,
  onSelect,
  align = 'end',
  className,
  disabled,
}: ActionMenuProps) {
  const id = useId()
  const [open, toggle] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const end = useRef(false)
  function enabled() {
    return Array.from(menu.current?.querySelectorAll<HTMLButtonElement>('button:enabled') ?? [])
  }
  function close(focus = true) {
    toggle(false)
    if (focus) button.current?.focus({ preventScroll: true })
  }
  useDisplayEffect(() => {
    const el = menu.current
    const anchor = button.current
    if (!open || !el || !anchor) return
    if (el.showPopover) {
      el.setAttribute('popover', 'manual')
      el.showPopover()
    }
    function reposition() {
      if (!el || !anchor) return
      const box = anchor.getBoundingClientRect()
      const start = (align === 'start') !== (getComputedStyle(anchor).direction === 'rtl')
      const left = clamp(
        start ? box.left : box.right - el.offsetWidth,
        8,
        window.innerWidth - el.offsetWidth - 8,
      )
      const bottom = window.innerHeight - box.bottom
      const above = bottom < el.offsetHeight + 16 && bottom < box.top
      const top = above ? box.top - 8 - el.offsetHeight : box.bottom + 8
      el.style.left = left + 'px'
      el.style.top = clamp(top, 8, window.innerHeight - el.offsetHeight - 8) + 'px'
      el.style.transformOrigin = (start ? 'left' : 'right') + (above ? ' bottom' : ' top')
    }
    function outside(e: Event) {
      if (!el?.contains(e.target as Node) && !anchor?.contains(e.target as Node)) toggle(false)
    }
    reposition()
    const options = enabled()
    ;(options[end.current ? options.length - 1 : 0] ?? el).focus({ preventScroll: true })
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('focusin', outside)
    window.addEventListener('resize', reposition)
    window.addEventListener('scroll', reposition, true)
    return () => {
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('focusin', outside)
      window.removeEventListener('resize', reposition)
      window.removeEventListener('scroll', reposition, true)
      if (el.hidePopover && el.matches(':popover-open')) el.hidePopover()
    }
  }, [open, align])
  useEffect(() => {
    if (disabled || !items.length) toggle(false)
  }, [disabled, items.length])
  return (
    <div className={cx('lu-menu', className)}>
      <button
        type="button"
        className="lu-menu-button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        ref={button}
        aria-label={label}
        disabled={disabled || !items.length}
        onClick={() => {
          end.current = false
          toggle(!open)
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            end.current = e.key === 'ArrowUp'
            toggle(true)
          }
        }}
      >
        {trigger}
      </button>
      {open && (
        <div
          id={id}
          className="lu-menu-list"
          role="menu"
          aria-label={label}
          ref={menu}
          tabIndex={-1}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault()
              e.stopPropagation()
              close()
              return
            }
            if (e.key === 'Tab') {
              close()
              return
            }
            const choices = enabled()
            if (!choices.length) return
            const current = choices.indexOf(document.activeElement as HTMLButtonElement)
            let next: number | undefined
            if (e.key === 'ArrowDown') next = current + 1
            if (e.key === 'ArrowUp') next = current - 1
            if (e.key === 'Home') next = 0
            if (e.key === 'End') next = choices.length - 1
            if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.length === 1 && e.key.trim()) {
              for (let d = 1; d <= choices.length; d++) {
                const i = (current + d) % choices.length
                if (choices[i].innerText.trim().toLowerCase().startsWith(e.key.toLowerCase())) {
                  next = i
                  break
                }
              }
            }
            if (next === undefined) return
            e.preventDefault()
            choices[(next + choices.length) % choices.length].focus()
          }}
        >
          {items.map((item) => (
            <button
              type="button"
              role="menuitem"
              key={item.value}
              disabled={item.disabled}
              tabIndex={-1}
              className={cx(item.danger && 'lu-menu-danger')}
              onClick={() => {
                close()
                onSelect(item.value)
              }}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export interface SheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  side?: 'right' | 'bottom' | 'left'
  closeLabel?: string
  closeOnBackdrop?: boolean
  className?: string
  width?: number
}
export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  side = 'right',
  closeLabel = '关闭面板',
  closeOnBackdrop = true,
  className,
  width = 420,
}: SheetProps) {
  const id = useId()
  const root = useRef<HTMLDialogElement>(null)
  const backdrop = useRef(false)
  const drag = useRef<{ id: number; start: number; time: number } | undefined>(undefined)
  const [retained, keep] = useState(open)
  const visible = open || retained
  useDisplayEffect(() => {
    if (open) {
      keep(true)
      return
    }
    if (!retained) return
    if (reduced()) {
      keep(false)
      return
    }
    const timer = setTimeout(() => keep(false), 250)
    return () => clearTimeout(timer)
  }, [open, retained])
  useDisplayEffect(() => {
    const el = root.current
    if (!visible || !el) return
    const old = document.activeElement
    el.showModal()
    return () => {
      drag.current = undefined
      el.close()
      if (old instanceof HTMLElement && old.isConnected) old.focus({ preventScroll: true })
    }
  }, [visible])
  function end(e: PointerEvent<HTMLDivElement>, commit: boolean) {
    const start = drag.current
    if (!start || start.id !== e.pointerId) return
    const offset = e.clientY - start.start
    drag.current = undefined
    root.current?.removeAttribute('data-dragging')
    root.current?.style.removeProperty('--lu-pull')
    if (commit && (offset > 85 || (offset > 28 && offset / (e.timeStamp - start.time + 1) > 0.45)))
      onOpenChange(false)
  }
  if (!visible) return null
  return (
    <dialog
      ref={root}
      aria-labelledby={id}
      aria-describedby={description ? id + '-desc' : undefined}
      aria-modal="true"
      className={cx('lu-sheet', 'lu-sheet-' + side, !open && 'lu-sheet-out', className)}
      style={{ '--lu-sheet-size': clamp(width, 240, 960) + 'px' } as CSSProperties}
      onPointerDown={(e) => {
        backdrop.current = e.target === e.currentTarget
      }}
      onClick={(e) => {
        if (backdrop.current && closeOnBackdrop && e.target === e.currentTarget && open)
          onOpenChange(false)
        backdrop.current = false
      }}
      onCancel={(e) => {
        e.preventDefault()
        if (open) onOpenChange(false)
      }}
      onClose={(e) => {
        if (open && !e.currentTarget.open) onOpenChange(false)
      }}
    >
      <div className="lu-sheet-inner">
        {side === 'bottom' && (
          <div
            className="lu-pull-tab"
            aria-hidden="true"
            onPointerDown={(e) => {
              if (e.button !== 0 || drag.current) return
              drag.current = { id: e.pointerId, start: e.clientY, time: e.timeStamp }
              e.currentTarget.setPointerCapture?.(e.pointerId)
              root.current?.setAttribute('data-dragging', '')
            }}
            onPointerMove={(e) => {
              if (e.pointerId === drag.current?.id)
                root.current?.style.setProperty(
                  '--lu-pull',
                  Math.max(0, e.clientY - drag.current.start) + 'px',
                )
            }}
            onPointerUp={(e) => end(e, true)}
            onPointerCancel={(e) => end(e, false)}
            onLostPointerCapture={(e) => end(e, false)}
          />
        )}
        <div className="lu-sheet-title">
          <h2 id={id}>{title}</h2>
          <button
            type="button"
            className="lu-close"
            aria-label={closeLabel}
            onClick={() => onOpenChange(false)}
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
              <path
                d="m3 3 10 10M13 3 3 13"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        <div className="lu-sheet-content">
          {description && (
            <p className="lu-sheet-description" id={id + '-desc'}>
              {description}
            </p>
          )}
          {children}
        </div>
        {footer && <div className="lu-sheet-footer">{footer}</div>}
      </div>
    </dialog>
  )
}
