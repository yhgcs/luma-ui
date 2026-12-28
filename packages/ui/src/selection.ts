import { useRef, type KeyboardEvent } from 'react'
import { stepIndex } from './precision.js'
import { useValue } from './internal.js'

export interface SingleChoice {
  label: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  disabled?: boolean
  className?: string
}

// A shared roving tab stop stays valid when choices are removed or disabled.
export function useSingleChoice(
  items: readonly { value: string; disabled?: boolean }[],
  props: SingleChoice,
) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const [value, update] = useValue(props.value, props.defaultValue ?? '', props.onValueChange)
  const enabled = items.flatMap((item, index) => (item.disabled ? [] : [index]))
  const current = enabled.find((index) => items[index].value === value) ?? enabled[0] ?? -1
  function choose(index: number, focus = false) {
    if (props.disabled || !enabled.includes(index)) return
    if (focus) refs.current[index]?.focus({ preventScroll: true })
    if (index !== current) update(items[index].value)
  }
  function option(index: number) {
    return {
      ref: (el: HTMLButtonElement | null) => {
        refs.current[index] = el
      },
      type: 'button' as const,
      role: 'radio',
      disabled: props.disabled || items[index].disabled,
      tabIndex: current === index ? 0 : -1,
      'aria-checked': index === current,
      onClick: () => choose(index),
      onKeyDown: (e: KeyboardEvent) => {
        const next = stepIndex(e, enabled.indexOf(index), enabled.length)
        if (next !== undefined) choose(enabled[next], true)
      },
    }
  }
  return { current, enabled, option, choose }
}
