import { useEffect, useId, useRef, useState, type ReactNode, type KeyboardEvent } from 'react'
import { clamp, cx, useValue } from './internal.js'
import { Arrow, styleVars, useDisplayEffect } from './precision.js'
import { useTrack, useDimensions, type Contact } from './surface.js'

export interface FlowNode {
  id: string
  label: string
  x: number
  y: number
  icon?: ReactNode
  detail?: string
}
export interface FlowEdge {
  from: string
  to: string
  active?: boolean
}
export interface FlowCanvasProps {
  label: string
  nodes?: readonly FlowNode[]
  defaultNodes?: readonly FlowNode[]
  onNodesChange?: (nodes: FlowNode[]) => void
  edges: readonly FlowEdge[]
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  height?: number
  nodeWidth?: number
  snap?: number
  movable?: boolean
  animated?: boolean
  className?: string
}
const restrict = (x: number) => clamp(x, 0, 100)
type XY = { x: number; y: number }
function curve(a: XY, b: XY) {
  const x = (a.x + b.x) / 2,
    y = (a.y + b.y) / 2
  const controls = Math.abs(a.x - b.x) > Math.abs(a.y - b.y) ? [x, a.y, x, b.y] : [a.x, y, b.x, y]
  return 'M' + a.x + ' ' + a.y + 'C' + controls.join(' ') + ' ' + b.x + ' ' + b.y
}
export function FlowCanvas({
  label,
  nodes,
  defaultNodes = [],
  edges,
  value,
  defaultValue = '',
  onNodesChange,
  onValueChange,
  height = 270,
  nodeWidth = 118,
  snap = 1,
  movable = true,
  animated = true,
  className,
}: FlowCanvasProps) {
  const layer = useRef<HTMLDivElement>(null)
  const [list, set] = useValue<readonly FlowNode[]>(nodes, defaultNodes, (next) =>
    onNodesChange?.([...next]),
  )
  const [selection, choose] = useValue(value, defaultValue, onValueChange)
  const bounds = useDimensions(layer)
  const points = new Map(
    list.map((node) => [
      node.id,
      { x: (restrict(node.x) * bounds.width) / 100, y: (restrict(node.y) * bounds.height) / 100 },
    ]),
  )
  function update(node: FlowNode, x: number, y: number, restore = false) {
    const spacing = clamp(snap, 0.1, 50) || 1
    const at = (v: number) => restrict(restore ? v : +(Math.round(v / spacing) * spacing).toFixed(3))
    const xx = at(x),
      yy = at(y)
    if (list.some((n) => n.id === node.id && (n.x !== xx || n.y !== yy)))
      set(list.map((n) => (n.id === node.id ? { ...n, x: xx, y: yy } : n)))
  }
  return (
    <div
      role="group"
      aria-label={label}
      className={cx('lu-flow', className)}
      data-movable={movable}
      data-animated={animated}
      style={styleVars({
        '--lu-flow-w': clamp(nodeWidth, 46, 300) + 'px',
        '--lu-flow-h': clamp(height, 108, 1800) + 'px',
      })}
    >
      <div className="lu-flow-plane" ref={layer}>
        <svg aria-hidden="true" width="100%" height="100%">
          {edges.map(({ from, to, active = true }, k) => {
            const a = points.get(from),
              b = points.get(to)
            if (!a || !b) return null
            const d = curve(a, b)
            const dx = b.x - a.x,
              dy = b.y - a.y
            const angle =
              (Math.atan2(
                dy * (Math.abs(dx) > Math.abs(dy) ? 2 : 1),
                dx * (Math.abs(dx) > Math.abs(dy) ? 1 : 2),
              ) *
                180) /
              Math.PI
            return (
              <g key={from + '-' + to + k} data-active={active}>
                <path d={d} />
                {active && animated && <path d={d} pathLength={100} />}
                <polyline
                  points="-4,-4 1,0 -4,4"
                  fill="none"
                  strokeLinejoin="round"
                  transform={`translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2}) rotate(${angle})`}
                />
              </g>
            )
          })}
        </svg>
        {list.map((node) => (
          <Node
            key={node.id}
            {...{ node, update, movable, snap, bounds }}
            active={selection === node.id}
            activate={() => choose(node.id)}
          />
        ))}
      </div>
    </div>
  )
}

function Node({
  node,
  update,
  movable,
  active,
  bounds,
  snap,
  activate,
}: {
  node: FlowNode
  update: (node: FlowNode, x: number, y: number, restore?: boolean) => void
  active: boolean
  movable: boolean
  bounds: { width: number; height: number }
  snap: number
  activate: () => void
}) {
  const handlers = useTrack(
    !movable,
    (e) => ({ x: e.clientX, y: e.clientY, start: node }),
    (s, e) => {
      update(
        node,
        s.start.x + ((e.clientX - s.x) * 100) / (bounds.width || 1),
        s.start.y + ((e.clientY - s.y) * 100) / (bounds.height || 1),
      )
    },
    (s, cancel) => {
      if (cancel) update(node, s.start.x, s.start.y, true)
    },
  )
  return (
    <button
      type="button"
      className="lu-node"
      aria-pressed={active}
      onClick={activate}
      style={{ left: restrict(node.x) + '%', top: restrict(node.y) + '%' }}
      {...handlers}
      onKeyDown={(e) => {
        if (!movable || e.altKey || e.metaKey || e.ctrlKey) return
        const by = clamp(snap, 0.1, 50) * (e.shiftKey ? 5 : 1)
        const dirs: Record<string, [number, number]> = {
          ArrowDown: [0, by],
          ArrowUp: [0, -by],
          ArrowLeft: [-by, 0],
          ArrowRight: [by, 0],
        }
        const offset = dirs[e.key]
        if (!Array.isArray(offset)) return
        e.preventDefault()
        update(node, node.x + offset[0], node.y + offset[1])
      }}
    >
      {node.icon && <span aria-hidden="true">{node.icon}</span>}
      <span>
        {node.label}
        {node.detail && <small>{node.detail}</small>}
      </span>
    </button>
  )
}

export interface SplitPaneProps {
  label: string
  first: ReactNode
  second: ReactNode
  direction?: 'horizontal' | 'vertical'
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  className?: string
}
export function SplitPane({
  label,
  first,
  second,
  direction = 'horizontal',
  value,
  defaultValue = 50,
  onValueChange,
  min = 15,
  max = 85,
  className,
}: SplitPaneProps) {
  const [current, change] = useValue(value, defaultValue, onValueChange)
  const id = useId(),
    root = useRef<HTMLDivElement>(null)
  const low = restrict(Math.min(min, max)),
    high = restrict(Math.max(min, max))
  const ratio = clamp(current, low, high)
  const column = direction === 'vertical'
  function start(e: Contact) {
    const box = root.current!.getBoundingClientRect()
    return {
      ratio,
      distance: column ? box.height : box.width,
      sign: !column && getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1,
      coord: column ? e.clientY : e.clientX,
    }
  }
  function set(n: number) {
    change(clamp(Math.round(n * 10) / 10, low, high))
  }
  const handlers = useTrack(
    low === high,
    start,
    (s, e) =>
      set(
        s.ratio +
          (s.sign * ((column ? e.clientY : e.clientX) - s.coord) * 100) / Math.max(1, s.distance - 16),
      ),
    (s, cancel) => {
      if (cancel) change(s.ratio)
    },
  )
  return (
    <div
      className={cx('lu-split', className)}
      data-direction={direction}
      style={styleVars({ '--lu-split-a': ratio + 'fr', '--lu-split-b': 100 - ratio + 'fr' })}
      ref={root}
    >
      <div id={id} className="lu-pane">
        {first}
      </div>
      <div
        role="separator"
        className="lu-divider"
        tabIndex={0}
        aria-controls={id}
        aria-orientation={column ? 'horizontal' : 'vertical'}
        aria-label={label}
        aria-valuemin={low}
        aria-valuemax={high}
        aria-valuenow={ratio}
        {...handlers}
        onDoubleClick={() => set(defaultValue)}
        onKeyDown={(e) => {
          if (e.altKey || e.metaKey || e.ctrlKey) return
          const step =
            (e.shiftKey ? 10 : 2) *
            (!column && getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1)
          const map: Record<string, number> = {
            Home: low,
            End: high,
            Enter: defaultValue,
            [column ? 'ArrowUp' : 'ArrowLeft']: ratio - step,
            [column ? 'ArrowDown' : 'ArrowRight']: ratio + step,
          }
          if (typeof map[e.key] === 'number') {
            e.preventDefault()
            set(map[e.key])
          }
        }}
      />
      <div className="lu-pane">{second}</div>
    </div>
  )
}

export interface TreeItem {
  id: string
  label: string
  icon?: ReactNode
  children?: readonly TreeItem[]
}
export interface TreeViewProps {
  label: string
  items: readonly TreeItem[]
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  expanded?: readonly string[]
  defaultExpanded?: readonly string[]
  onExpandedChange?: (ids: string[]) => void
  className?: string
}
type Branch = {
  item: TreeItem
  parent?: string
  level: number
  visible: boolean
  position: number
  size: number
}
export function TreeView({
  label,
  items,
  value,
  defaultValue = '',
  onValueChange,
  expanded,
  defaultExpanded = [],
  onExpandedChange,
  className,
}: TreeViewProps) {
  const [active, choose] = useValue(value, defaultValue, onValueChange)
  const [open, set] = useValue<readonly string[]>(expanded, defaultExpanded, (ids) =>
    onExpandedChange?.([...ids]),
  )
  const [last, remember] = useState('')
  const refs = useRef(new Map<string, HTMLDivElement>())
  const shown: Branch[] = []
  function walk(list: readonly TreeItem[], level = 1, parent?: string) {
    for (const [index, item] of list.entries()) {
      const visible = open.includes(item.id)
      shown.push({ item, parent, level, visible, position: index + 1, size: list.length })
      if (visible && item.children?.length) walk(item.children, level + 1, item.id)
    }
  }
  walk(items)
  const target =
    shown.find((b) => b.item.id === last) ?? shown.find((b) => b.item.id === active) ?? shown[0]
  const focus = (id?: string) => {
    if (id !== undefined) refs.current.get(id)?.focus()
  }
  function toggle({ item, visible }: Branch) {
    set(visible ? open.filter((id) => id !== item.id) : [...open, item.id])
  }
  function select(b: Branch) {
    if (b.item.children?.length) toggle(b)
    else choose(b.item.id)
  }
  function key(e: KeyboardEvent, b: Branch, index: number) {
    if (e.altKey || e.metaKey || e.ctrlKey) return
    switch (e.key) {
      case 'ArrowDown':
        focus(shown[index + 1]?.item.id)
        break
      case 'ArrowUp':
        focus(shown[index - 1]?.item.id)
        break
      case 'ArrowRight':
        if (b.item.children?.length) {
          if (b.visible) focus(b.item.children[0].id)
          else toggle(b)
        }
        break
      case 'ArrowLeft':
        if (b.visible && b.item.children?.length) toggle(b)
        else focus(b.parent)
        break
      case 'Home':
        focus(shown[0].item.id)
        break
      case 'End':
        focus(shown.at(-1)?.item.id)
        break
      case ' ':
      case 'Enter':
        select(b)
        break
      default: {
        if (e.key.length !== 1) return
        const match = [...shown.slice(index + 1), ...shown.slice(0, index)].find((row) =>
          row.item.label.toLocaleLowerCase().startsWith(e.key.toLocaleLowerCase()),
        )
        if (!match) return
        focus(match.item.id)
      }
    }
    e.preventDefault()
  }
  return (
    <div role="tree" aria-label={label} className={cx('lu-tree', className)}>
      {shown.map((b, i) => {
        const { item, level, visible } = b
        const branch = !!item.children?.length

        return (
          <div
            role="treeitem"
            aria-label={item.label}
            aria-level={level}
            aria-posinset={b.position}
            aria-setsize={b.size}
            aria-selected={branch ? undefined : item.id === active}
            aria-expanded={branch ? visible : undefined}
            tabIndex={b === target ? 0 : -1}
            key={item.id}
            ref={(el) => {
              if (el) refs.current.set(item.id, el)
              else refs.current.delete(item.id)
            }}
            style={styleVars({ '--lu-depth': level - 1 })}
            onFocus={() => remember(item.id)}
            onClick={() => {
              focus(item.id)
              select(b)
            }}
            onKeyDown={(e) => key(e, b, i)}
          >
            <span aria-hidden="true">{branch && <Arrow direction="right" />}</span>
            {item.icon && <span aria-hidden="true">{item.icon}</span>}
            <span>{item.label}</span>
          </div>
        )
      })}
    </div>
  )
}

export interface LogEntry {
  id: string
  message: string
  level?: 'info' | 'success' | 'warning' | 'error'
  time?: string
}
export interface LogStreamProps {
  label: string
  entries: readonly LogEntry[]
  height?: number
  following?: boolean
  defaultFollowing?: boolean
  onFollowingChange?: (follow: boolean) => void
  labels?: {
    pause: string
    resume: string
    info: string
    success: string
    warning: string
    error: string
  }
  className?: string
}
const logLabels = {
  pause: 'Pause scrolling',
  resume: 'Follow latest',
  info: 'Info',
  success: 'Done',
  warning: 'Warn',
  error: 'Error',
}
export function LogStream({
  label,
  entries,
  height = 180,
  following,
  defaultFollowing = true,
  onFollowingChange,
  labels = logLabels,
  className,
}: LogStreamProps) {
  const [live, follow] = useValue(following, defaultFollowing, onFollowingChange)
  const root = useRef<HTMLDivElement>(null)
  const top = useRef(0)
  const { height: h, width } = useDimensions(root)
  useDisplayEffect(() => {
    const region = root.current
    if (!region || !live) return
    region.scrollTop = region.scrollHeight
    top.current = region.scrollTop
  }, [entries, live, h, width])
  useEffect(() => {
    if (!entries.length) top.current = 0
  }, [entries.length])
  return (
    <div className={cx('lu-console', className)}>
      <div className="lu-console-title">
        <strong>{label}</strong>
        <button type="button" onClick={() => follow(!live)}>
          <i data-live={live} />
          {live ? labels.pause : labels.resume}
        </button>
      </div>
      <div
        ref={root}
        tabIndex={0}
        className="lu-log"
        role="log"
        aria-label={label}
        aria-live={live ? 'polite' : 'off'}
        aria-relevant="additions"
        style={{ height: clamp(height, 52, 1200) }}
        onScroll={(e) => {
          const el = e.currentTarget
          if (
            live &&
            el.scrollTop < top.current - 1 &&
            el.scrollHeight - el.scrollTop - el.clientHeight > 2
          )
            follow(false)
          top.current = el.scrollTop
        }}
      >
        {entries.map(({ id, message, time, level = 'info' }) => (
          <div key={id} data-level={level}>
            {time && <span>{time}</span>}
            <b>{labels[level]}</b>
            <span>{message}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
