import type { KeyboardEvent, PointerEvent } from 'react'
import { useRef } from 'react'
import { clamp } from './internal.js'
import { percent } from './physics.js'

export interface ScaleProps {
  min?: number
  max?: number
  step?: number
  disabled?: boolean
}
export function scaleFor({ min = 0, max = 100, step = 1 }: ScaleProps) {
  const low = Number.isFinite(min) ? min : 0
  const top = Number.isFinite(max) ? Math.max(low, max) : low
  const by = Number.isFinite(step) && step > 0 ? step : 1
  const span = top - low
  function snap(input: number) {
    if (input >= top) return top
    const n = low + Math.round((input - low) / by) * by
    return clamp(Number(n.toFixed(10)), low, top)
  }
  function key(e: KeyboardEvent, current: number, change: (v: number) => void, rtl = true) {
    const direction = rtl && getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1
    const next: Record<string, number> = {
      Home: low,
      End: top,
      ArrowDown: current - by,
      ArrowUp: current + by,
      ArrowLeft: current - direction * by,
      ArrowRight: current + direction * by,
      PageDown: current - 10 * by,
      PageUp: current + 10 * by,
    }
    if (!(typeof next[e.key] === 'number') || e.altKey || e.ctrlKey || e.metaKey) return
    e.preventDefault()
    change(snap(next[e.key]))
  }
  function ratio(value: number) {
    return percent((value - low) / span)
  }
  return {
    low,
    top,
    snap,
    key,
    ratio,
    toValue: (fraction: number) => snap(low + span * percent(fraction)),
  }
}

export function useDrag(
  disabled: boolean,
  apply: (el: HTMLElement, x: number, y: number, start: boolean, e: PointerEvent<HTMLElement>) => void,
  finish?: () => void,
) {
  const id = useRef<number | null>(null)
  function update(e: PointerEvent<HTMLElement>, start: boolean) {
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    const x = (e.clientX - rect.left) / (rect.width || 1)
    const y = (e.clientY - rect.top) / (rect.height || 1)
    apply(el, x, y, start, e)
  }
  function end(e: PointerEvent<HTMLElement>) {
    if (id.current !== e.pointerId) return
    id.current = null
    e.currentTarget.removeAttribute('data-dragging')
    finish?.()
  }
  return {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (disabled || e.button !== 0 || id.current !== null) return
      id.current = e.pointerId
      e.currentTarget.setPointerCapture?.(e.pointerId)
      e.currentTarget.setAttribute('data-dragging', '')
      update(e, true)
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      if (!disabled && id.current === e.pointerId) update(e, false)
    },
    onPointerUp: end,
    onPointerCancel: end,
    onLostPointerCapture: end,
  }
}
