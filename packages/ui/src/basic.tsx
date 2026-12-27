import { forwardRef, useState } from 'react'
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react'
import { cx, clamp, type Size, type Tone } from './internal.js'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'solid' | 'secondary' | 'ghost' | 'danger'
  size?: Size
  pill?: boolean
  loading?: boolean
}
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    className,
    type = 'button',
    variant = 'primary',
    size = 'md',
    pill,
    disabled,
    loading,
    children,
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
      className={cx('lu-button', 'lu-' + size, 'lu-btn-' + variant, pill && 'lu-pill', className)}
    >
      {loading && <span className="lu-spinner" aria-hidden="true" />}
      {children}
    </button>
  )
})

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone
  dot?: boolean
}
export function Badge({ className, tone = 'neutral', dot, ...rest }: BadgeProps) {
  return <span {...rest} className={cx('lu-badge', 'lu-' + tone, dot && 'lu-dot', className)} />
}

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'outline' | 'soft' | 'glass' | 'elevated'
}
export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { variant = 'outline', className, ...rest },
  ref,
) {
  return <div {...rest} ref={ref} className={cx('lu-card', 'lu-card-' + variant, className)} />
})

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  name: string
  src?: string
  fallback?: ReactNode
  size?: Size
}
export function Avatar({ name, src, fallback, size = 'md', className, ...rest }: AvatarProps) {
  const [error, setError] = useState<string>()
  const parts = name.trim().split(/\s+/u)
  const initials =
    parts.length > 1
      ? [parts[0], parts[parts.length - 1]].map((s) => Array.from(s)[0]).join('')
      : Array.from(name.trim()).slice(0, 2).join('')
  return (
    <span role="img" aria-label={name} {...rest} className={cx('lu-avatar', 'lu-' + size, className)}>
      {src && src !== error ? (
        <img src={src} alt="" onError={() => setError(src)} />
      ) : (
        (fallback ?? initials.toLocaleUpperCase())
      )}
    </span>
  )
}

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  value: number
  max?: number
  tone?: Tone
}
export function Progress({ value, max = 100, tone = 'accent', className, ...rest }: ProgressProps) {
  const top = Number.isFinite(max) && max > 0 ? max : 100
  const limited = clamp(value, 0, top)
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={top}
      aria-valuenow={limited}
      {...rest}
      className={cx('lu-progress', 'lu-' + tone, className)}
    >
      <span style={{ width: (limited / top) * 100 + '%' }} />
    </div>
  )
}

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  label?: string
  size?: Size
}
export function Spinner({ label = '加载中', size = 'md', className, ...rest }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      {...rest}
      className={cx('lu-spinner', 'lu-' + size, className)}
    />
  )
}
