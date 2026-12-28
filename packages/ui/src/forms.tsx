import { forwardRef, useId, useState } from 'react'
import type {
  CSSProperties,
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
  ReactNode,
} from 'react'
import { clamp, cx, useValue, type Size } from './internal.js'

interface Field {
  label?: ReactNode
  hint?: ReactNode
  error?: ReactNode
  className?: string
  id?: string
  'aria-describedby'?: string
}

function FieldFrame({ label, hint, error, className, id, children }: Field & { children: ReactNode }) {
  return (
    <div className={cx('lu-field', className)}>
      {label != null && <label htmlFor={id}>{label}</label>}
      {children}
      {(error || hint) && (
        <div
          id={id + '-hint'}
          className={cx('lu-hint', !!error && 'lu-error')}
          role={error ? 'alert' : undefined}
        >
          {error || hint}
        </div>
      )}
    </div>
  )
}
function useField(props: Field) {
  const uid = useId()
  const { id = uid, hint, error, 'aria-describedby': described } = props
  return {
    id,
    ...(error ? { 'aria-invalid': true as const } : {}),
    'aria-describedby':
      [described, (hint || error) && id + '-hint'].filter(Boolean).join(' ') || undefined,
  }
}

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>, Field {
  size?: Size
  leading?: ReactNode
  trailing?: ReactNode
}
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(props, ref) {
  const { label, hint, error, className, leading, trailing, size = 'md', ...rest } = props
  const field = useField(props)
  return (
    <FieldFrame {...{ label, hint, error, className }} id={field.id}>
      <div className={cx('lu-box', 'lu-' + size, !!error && 'lu-invalid')}>
        {leading}
        <input ref={ref} {...rest} {...field} />
        {trailing}
      </div>
    </FieldFrame>
  )
})

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, Field {}
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(props, ref) {
  const { label, hint, error, className, ...rest } = props
  const field = useField(props)
  return (
    <FieldFrame {...{ label, hint, error, className }} id={field.id}>
      <textarea
        rows={3}
        ref={ref}
        {...rest}
        {...field}
        className={cx('lu-box', !!error && 'lu-invalid')}
      />
    </FieldFrame>
  )
})

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size' | 'multiple'>, Field {
  size?: Size
  options?: ReadonlyArray<{ label: string; value: string; disabled?: boolean }>
}
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(props, ref) {
  const { label, hint, error, className, size = 'md', children, options, ...rest } = props
  const field = useField(props)
  return (
    <FieldFrame {...{ label, hint, error, className }} id={field.id}>
      <div className={cx('lu-box', 'lu-select', 'lu-' + size, !!error && 'lu-invalid')}>
        <select ref={ref} {...rest} {...field}>
          {options
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path
            d="m4 6 4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </FieldFrame>
  )
})

interface ToggleProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'children'> {
  label?: ReactNode
  onCheckedChange?: (checked: boolean) => void
}
export interface SwitchProps extends ToggleProps {
  size?: Size
  tone?: 'accent' | 'success'
}
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { label, className, onCheckedChange, onChange, size = 'md', tone = 'accent', ...rest },
  ref,
) {
  return (
    <label className={cx('lu-toggle', 'lu-switch', 'lu-' + size, 'lu-' + tone, className)}>
      {label}
      <input
        {...rest}
        type="checkbox"
        role="switch"
        ref={ref}
        onChange={(e) => {
          onChange?.(e)
          onCheckedChange?.(e.currentTarget.checked)
        }}
      />
      <span className="lu-track" aria-hidden="true" />
    </label>
  )
})

export type CheckboxProps = ToggleProps
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, className, onCheckedChange, onChange, ...rest },
  ref,
) {
  return (
    <label className={cx('lu-toggle', 'lu-check', className)}>
      <input
        {...rest}
        type="checkbox"
        ref={ref}
        onChange={(e) => {
          onChange?.(e)
          onCheckedChange?.(e.currentTarget.checked)
        }}
      />
      <span className="lu-track" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path
            d="m2.2 7.3 3.3 3.3 6.3-7"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {label}
    </label>
  )
})

export interface SliderProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'defaultValue' | 'min' | 'max' | 'type' | 'size'
> {
  value?: number
  defaultValue?: number
  min?: number
  max?: number
  onValueChange?: (next: number) => void
}
export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  { value, defaultValue, min = 0, max = 100, onValueChange, onChange, style, className, ...rest },
  ref,
) {
  const [current, update] = useValue(value, defaultValue ?? min, onValueChange)
  const top = Math.max(max, min)
  const limited = clamp(current, min, top)
  const fill = ((limited - min) / (top - min || 1)) * 100
  return (
    <input
      {...rest}
      ref={ref}
      type="range"
      min={min}
      max={top}
      value={limited}
      className={cx('lu-slider', className)}
      style={{ '--lu-fill': fill + '%', ...style } as CSSProperties}
      onChange={(e) => {
        onChange?.(e)
        update(e.currentTarget.valueAsNumber)
      }}
    />
  )
})

export interface StepperProps {
  label: string
  labels?: { decrease: string; increase: string }
  value?: number
  defaultValue?: number
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  onValueChange?: (value: number) => void
  className?: string
}
export function Stepper({
  label,
  labels,
  value,
  defaultValue = 0,
  min = 0,
  max = 99,
  step = 1,
  disabled,
  onValueChange,
  className,
}: StepperProps) {
  const [current, update] = useValue(value, defaultValue, onValueChange)
  const [draft, setDraft] = useState<string>()
  const high = Math.max(min, max)
  const n = clamp(current, min, high)
  const amount = step > 0 ? step : 1
  function commit(next: number) {
    setDraft(undefined)
    update(clamp(Number(next.toFixed(10)), min, high))
  }
  return (
    <div className={cx('lu-stepper', className)}>
      <button
        type="button"
        aria-label={labels?.decrease ?? '减少' + label}
        disabled={disabled || n <= min}
        onClick={() => commit(n - amount)}
      >
        −
      </button>
      <input
        aria-label={label}
        type="number"
        min={min}
        max={high}
        step={amount}
        value={draft ?? n}
        disabled={disabled}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          if (draft) commit(Number(draft))
          else setDraft(undefined)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            e.currentTarget.blur()
          }
          if (e.key === 'Escape') setDraft(undefined)
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault()
            commit((draft ? Number(draft) : n) + (e.key === 'ArrowUp' ? amount : -amount))
          }
        }}
      />
      <button
        type="button"
        aria-label={labels?.increase ?? '增加' + label}
        disabled={disabled || n >= high}
        onClick={() => commit(n + amount)}
      >
        +
      </button>
    </div>
  )
}
