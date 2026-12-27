import { useId, useRef } from 'react'
import type { ReactNode, KeyboardEvent, CSSProperties } from 'react'
import { cx, useValue, type Size } from './internal.js'

export interface Option {
  label: ReactNode
  value: string
  disabled?: boolean
}
interface OptionsProps {
  label: string
  value?: string
  defaultValue?: string
  onValueChange?: (next: string) => void
  className?: string
}

function useChoices(
  items: readonly Option[],
  { value, defaultValue, onValueChange }: OptionsProps,
  radio = false,
) {
  const buttons = useRef<Array<HTMLButtonElement | null>>([])
  const available = items.flatMap((it, i) => (it.disabled ? [] : [i]))
  const [active, setActive] = useValue(
    value,
    defaultValue ?? items[available[0]]?.value ?? '',
    onValueChange,
  )
  const index = items.findIndex((it) => it.value === active && !it.disabled)
  const selected = index < 0 ? available[0] : index
  function keyDown(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const pos = available.indexOf(i)
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl'
    let next = pos
    switch (e.key) {
      case 'ArrowLeft':
        next += rtl ? 1 : -1
        break
      case 'ArrowRight':
        next += rtl ? -1 : 1
        break
      case 'ArrowUp':
        if (!radio) return
        next -= 1
        break
      case 'ArrowDown':
        if (!radio) return
        next += 1
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = available.length - 1
        break
      default:
        return
    }
    e.preventDefault()
    const idx = available[(next + available.length) % available.length]
    buttons.current[idx]?.focus()
    setActive(items[idx].value)
  }
  function props(i: number) {
    return {
      tabIndex: selected === i ? 0 : -1,
      disabled: items[i].disabled,
      onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => keyDown(e, i),
      onClick: () => setActive(items[i].value),
      ref: (node: HTMLButtonElement | null) => {
        buttons.current[i] = node
      },
    }
  }
  return { selected, props }
}

export interface SegmentedProps extends OptionsProps {
  options: readonly Option[]
  size?: Size
  stretch?: boolean
}
export function Segmented({ options, size = 'md', stretch, ...rest }: SegmentedProps) {
  const { selected, props } = useChoices(options, rest, true)
  return (
    <div
      className={cx('lu-segmented', 'lu-' + size, stretch && 'lu-stretch', rest.className)}
      role="radiogroup"
      aria-label={rest.label}
    >
      {selected != null && (
        <span
          aria-hidden="true"
          className="lu-segment-cursor"
          style={{ '--lu-count': options.length, '--lu-index': selected } as CSSProperties}
        />
      )}
      {options.map((item, i) => (
        <button key={item.value} type="button" role="radio" aria-checked={selected === i} {...props(i)}>
          {item.label}
        </button>
      ))}
    </div>
  )
}

export interface TabsProps extends OptionsProps {
  items: ReadonlyArray<Option & { content: ReactNode }>
}
export function Tabs({ items, ...rest }: TabsProps) {
  const uid = useId()
  const { selected, props } = useChoices(items, rest)
  return (
    <div className={cx('lu-tabs', rest.className)}>
      <div role="tablist" aria-label={rest.label}>
        {items.map((item, i) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            id={uid + '-tab-' + i}
            aria-selected={selected === i}
            aria-controls={uid + '-panel-' + i}
            {...props(i)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item, i) => (
        <div
          key={item.value}
          role="tabpanel"
          tabIndex={0}
          id={uid + '-panel-' + i}
          aria-labelledby={uid + '-tab-' + i}
          hidden={selected !== i}
        >
          {item.content}
        </div>
      ))}
    </div>
  )
}

export interface AccordionProps {
  items: ReadonlyArray<{ value: string; title: ReactNode; content: ReactNode; disabled?: boolean }>
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (values: string[]) => void
  multiple?: boolean
  className?: string
}
export function Accordion({
  items,
  value,
  defaultValue,
  onValueChange,
  multiple = false,
  className,
}: AccordionProps) {
  const id = useId()
  const [active, update] = useValue(value, defaultValue ?? [], onValueChange)
  const expanded = multiple ? active : active.slice(0, 1)
  return (
    <div className={cx('lu-accordion', className)}>
      {items.map((item, i) => {
        const open = expanded.includes(item.value)
        return (
          <div key={item.value} className="lu-accordion-item">
            <button
              type="button"
              id={id + '-button-' + i}
              aria-expanded={open}
              aria-controls={id + '-content-' + i}
              disabled={item.disabled}
              onClick={() =>
                update(
                  open
                    ? expanded.filter((v) => v !== item.value)
                    : multiple
                      ? [...expanded, item.value]
                      : [item.value],
                )
              }
            >
              {item.title}
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="m3.5 6 4.5 4.5L12.5 6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <div
              id={id + '-content-' + i}
              role="region"
              aria-labelledby={id + '-button-' + i}
              hidden={!open}
            >
              {item.content}
            </div>
          </div>
        )
      })}
    </div>
  )
}
