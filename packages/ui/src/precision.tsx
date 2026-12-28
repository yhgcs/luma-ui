import {
  useEffect,
  useLayoutEffect,
  type KeyboardEvent,
  type PointerEvent,
  type CSSProperties,
} from 'react'
import { clamp } from './internal.js'
import { scaleFor, type ScaleProps } from './gestures.js'

export const useDisplayEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
export const styleVars = (vars: Record<`--${string}`, string | number | undefined>) =>
  vars as CSSProperties
export const boundedIndex = (value: number, size: number) =>
  Math.round(clamp(value, 0, Math.max(0, size - 1)))

export interface Scalar extends ScaleProps {
  label: string
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  formatValue?: (value: number) => string
  className?: string
}
export function sliderAttributes(
  props: Scalar,
  current: number,
  update: (value: number) => void,
  vertical = false,
) {
  const scale = scaleFor(props)
  return {
    role: 'slider',
    tabIndex: props.disabled ? -1 : 0,
    'aria-disabled': props.disabled,
    'aria-label': props.label,
    'aria-orientation': vertical ? ('vertical' as const) : ('horizontal' as const),
    'aria-valuemin': scale.low,
    'aria-valuemax': scale.top,
    'aria-valuenow': current,
    'aria-valuetext': props.formatValue?.(current),
    onKeyDown(e: KeyboardEvent) {
      if (!props.disabled) scale.key(e, current, update, !vertical)
    },
  }
}

// The visual surface can use two dimensions. Expose each axis as an ordinary slider
// for tab navigation, switch control, and screen-reader increment/decrement gestures.
export function Axis({
  axis = 'x',
  ...props
}: Scalar & { axis?: 'x' | 'y'; value: number; onValueChange: (value: number) => void }) {
  return (
    <span
      className="lu-axis"
      {...sliderAttributes(props, props.value, props.onValueChange, axis === 'y')}
    />
  )
}

// Capture the original target before the first movement. This keeps taps directed
// at nested buttons while drags can safely leave the bounds of the widget.
export function captureTarget(e: PointerEvent) {
  if (e.target instanceof Element) e.target.setPointerCapture?.(e.pointerId)
}

export function stepIndex(e: KeyboardEvent, current: number, size: number, vertical = false) {
  if (!size || e.metaKey || e.altKey || e.ctrlKey) return
  const rtl = !vertical && getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1
  const map: Record<string, number> = {
    Home: 0,
    End: size - 1,
    ArrowUp: current - 1,
    ArrowDown: current + 1,
    ArrowLeft: current - rtl,
    ArrowRight: current + rtl,
    PageUp: current - 4,
    PageDown: current + 4,
  }
  const index = map[e.key]
  if (typeof index !== 'number') return
  e.preventDefault()
  return boundedIndex(index, size)
}
export function Arrow({ direction }: { direction: 'left' | 'right' | 'up' | 'down' }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      style={{ transform: 'rotate(' + { right: 0, down: 90, left: 180, up: 270 }[direction] + 'deg)' }}
    >
      <path
        d="M6 3.5 10.5 8 6 12.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
