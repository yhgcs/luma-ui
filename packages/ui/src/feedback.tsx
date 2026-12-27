import { cloneElement, useEffect, useId, useRef, useState } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { cx, type Tone } from './internal.js'

export interface DialogProps {
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  open: boolean
  onOpenChange: (open: boolean) => void
  closeOnBackdrop?: boolean
  closeLabel?: string
  className?: string
}
export function Dialog({
  title,
  description,
  children,
  footer,
  open,
  onOpenChange,
  closeOnBackdrop = true,
  closeLabel = '关闭',
  className,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const heading = useId(),
    detail = useId()
  const backdrop = useRef(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !open) return
    const previous = document.activeElement
    el.showModal()
    return () => {
      el.close()
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true })
    }
  }, [open])
  return (
    <dialog
      ref={ref}
      className={cx('lu-dialog', className)}
      aria-labelledby={heading}
      aria-describedby={description ? detail : undefined}
      aria-modal="true"
      onCancel={(e) => {
        e.preventDefault()
        onOpenChange(false)
      }}
      onClose={(e) => {
        if (open && !e.currentTarget.open) onOpenChange(false)
      }}
      onPointerDown={(e) => {
        backdrop.current = e.target === e.currentTarget
      }}
      onClick={(e) => {
        if (closeOnBackdrop && backdrop.current && e.target === e.currentTarget) onOpenChange(false)
        backdrop.current = false
      }}
    >
      {open && (
        <div className="lu-dialog-body">
          <div className="lu-dialog-header">
            <h2 id={heading}>{title}</h2>
            <button
              className="lu-close"
              type="button"
              aria-label={closeLabel}
              onClick={() => onOpenChange(false)}
            >
              <CloseIcon />
            </button>
          </div>
          {description && (
            <p id={detail} className="lu-dialog-description">
              {description}
            </p>
          )}
          {children}
          {footer && <div className="lu-dialog-footer">{footer}</div>}
        </div>
      )}
    </dialog>
  )
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="m3.5 3.5 9 9m0-9-9 9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

export interface ToastProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
  duration?: number
  tone?: Tone
  closeLabel?: string
  className?: string
}

export function Toast({
  open,
  onOpenChange,
  children,
  duration = 3500,
  tone = 'neutral',
  closeLabel = '关闭提示',
  className,
}: ToastProps) {
  const close = useRef(onOpenChange)
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  useEffect(() => {
    close.current = onOpenChange
  }, [onOpenChange])
  useEffect(() => {
    if (!open) {
      setHover(false)
      setFocus(false)
      return
    }
    if (duration <= 0 || hover || focus) return
    const timer = setTimeout(() => close.current(false), duration)
    return () => clearTimeout(timer)
  }, [open, duration, hover, focus])
  if (!open) return null
  return (
    <div
      className={cx('lu-toast', 'lu-' + tone, className)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onOpenChange(false)
      }}
    >
      <div role={tone === 'danger' ? 'alert' : 'status'}>{children}</div>
      <button
        aria-label={closeLabel}
        type="button"
        className="lu-close"
        onClick={() => onOpenChange(false)}
      >
        <CloseIcon />
      </button>
    </div>
  )
}

export interface TooltipProps {
  content: ReactNode
  children: ReactElement<{ 'aria-describedby'?: string }>
  side?: 'top' | 'bottom'
  delay?: number
  className?: string
}
export function Tooltip({ children, content, side = 'top', delay = 350, className }: TooltipProps) {
  const id = useId()
  const [focused, focus] = useState(false)
  const [hovered, hover] = useState(false)
  const [shown, show] = useState(false)
  useEffect(() => {
    if (!hovered && !focused) {
      show(false)
      return
    }
    if (focused) {
      show(true)
      return
    }
    const timer = setTimeout(() => show(true), delay)
    return () => clearTimeout(timer)
  }, [hovered, focused, delay])
  useEffect(() => {
    if (!shown) return
    function escape(e: globalThis.KeyboardEvent) {
      if (e.key === 'Escape') show(false)
    }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [shown])
  return (
    <span
      className={cx('lu-tooltip', className)}
      onMouseEnter={() => hover(true)}
      onMouseLeave={() => hover(false)}
      onFocus={() => focus(true)}
      onBlur={() => focus(false)}
    >
      {cloneElement(children, {
        'aria-describedby': [children.props['aria-describedby'], id].filter(Boolean).join(' '),
      })}
      <span id={id} role="tooltip" className={'lu-tooltip-' + side} hidden={!shown}>
        {content}
      </span>
    </span>
  )
}
