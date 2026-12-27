import { useState } from 'react'

export function cx(...names: Array<string | false | undefined>) {
  return names.filter(Boolean).join(' ')
}

export function useValue<T>(value: T | undefined, initial: T, onChange?: (next: T) => void) {
  const [local, setLocal] = useState(initial)
  const current = value === undefined ? local : value
  function update(next: T) {
    if (Object.is(next, current)) return
    if (value === undefined) setLocal(next)
    onChange?.(next)
  }
  return [current, update] as const
}

export function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(Number.isFinite(value) ? value : min, max))
}
export type Size = 'sm' | 'md' | 'lg'
export type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger'
