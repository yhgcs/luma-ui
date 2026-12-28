import { useRef, useEffect, useState, useCallback, useId, type ReactNode } from 'react'
import { cx, clamp, useValue } from './internal.js'
import { styleVars, boundedIndex } from './precision.js'
import { useTrack, position, useMotionVisible, wrap, type Contact } from './surface.js'

export type PixelFrame = readonly string[]
interface PixelBase {
  label: string
  columns?: number
  rows?: number
  className?: string
}
function dimensions(columns = 12, rows = columns) {
  return [columns, rows].map((n) => Math.round(clamp(n, 1, 64)))
}

function Art({ frame, w, h }: { frame: PixelFrame; w: number; h: number }) {
  const paints = new Map<string, string>()
  for (let i = 0; i < w * h; i++) {
    const color = frame[i]
    if (color)
      paints.set(color, (paints.get(color) ?? '') + 'M' + (i % w) + ' ' + Math.floor(i / w) + 'h1v1h-1Z')
  }
  return (
    <svg
      aria-hidden="true"
      viewBox={'0 0 ' + w + ' ' + h}
      shapeRendering="crispEdges"
      preserveAspectRatio="none"
    >
      {Array.from(paints, ([fill, d]) => (
        <path key={fill} fill={fill} d={d} />
      ))}
    </svg>
  )
}
export interface PixelCanvasProps extends PixelBase {
  color: string
  value?: PixelFrame
  defaultValue?: PixelFrame
  onValueChange?: (frame: string[]) => void
  grid?: boolean
  disabled?: boolean
}
export function PixelCanvas({
  label,
  columns,
  rows,
  className,
  color,
  value,
  defaultValue = [],
  onValueChange,
  grid = true,
  disabled,
}: PixelCanvasProps) {
  const [w, h] = dimensions(columns, rows)
  const [source, update] = useValue<PixelFrame>(value, defaultValue, (f) =>
    onValueChange?.(Array.from(f)),
  )
  const [draft, preview] = useState<PixelFrame | null>(null)
  const [cursor, setCursor] = useState([0, 0])
  const px = boundedIndex(cursor[0], w),
    py = boundedIndex(cursor[1], h)
  const copy = () => Array.from({ length: w * h }, (_, i) => source[i] ?? '')
  function coord(e: Contact) {
    const [x, y] = position(e)
    return [boundedIndex(Math.floor(x * w), w), boundedIndex(Math.floor(y * h), h)]
  }
  function commit(frame: string[]) {
    if (frame.some((color, i) => color !== (source[i] ?? ''))) update(frame)
  }
  const track = useTrack(
    !!disabled,
    (e) => {
      const [x, y] = coord(e),
        pixels = copy()
      pixels[y * w + x] = color
      preview(pixels)
      setCursor([x, y])
      return { x, y, pixels, w, h, color }
    },
    (s, e) => {
      if (s.w !== w || s.h !== h) return
      const [x, y] = coord(e)
      const steps = Math.max(Math.abs(x - s.x), Math.abs(y - s.y))
      if (!steps) return
      const pixels = s.pixels.slice()
      for (let i = 1; i <= steps; i++)
        pixels[
          Math.round(s.y + ((y - s.y) * i) / steps) * w + Math.round(s.x + ((x - s.x) * i) / steps)
        ] = s.color
      Object.assign(s, { x, y, pixels })
      setCursor([x, y])
      preview(pixels)
    },
    (s, cancel) => {
      if (!cancel && w === s.w && h === s.h) commit(s.pixels)
      preview(null)
    },
  )
  return (
    <div
      className={cx('lu-pixels', className)}
      {...track}
      role="application"
      aria-label={label + ' · ' + (px + 1) + ', ' + (py + 1)}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      data-grid={grid}
      aria-keyshortcuts="ArrowUp ArrowDown ArrowRight ArrowLeft Enter Space Backspace"
      style={{
        aspectRatio: w + '/' + h,
        ...styleVars({ '--lu-px': 100 / w + '%', '--lu-py': 100 / h + '%' }),
      }}
      onKeyDown={(e) => {
        if (disabled || draft || e.metaKey || e.ctrlKey || e.altKey) return
        const move: Record<string, number[]> = {
          ArrowLeft: [-1, 0],
          ArrowRight: [1, 0],
          ArrowUp: [0, -1],
          ArrowDown: [0, 1],
        }
        if (move[e.key]) {
          e.preventDefault()
          const [dx, dy] = move[e.key]
          setCursor([boundedIndex(px + dx, w), boundedIndex(py + dy, h)])
        } else if ([' ', 'Enter', 'Backspace', 'Delete'].includes(e.key)) {
          e.preventDefault()
          const pixels = copy()
          pixels[py * w + px] = e.key === ' ' || e.key === 'Enter' ? color : ''
          commit(pixels)
        }
      }}
    >
      <Art frame={draft ?? source} w={w} h={h} />
      <i aria-hidden="true" style={{ left: (100 * px) / w + '%', top: (100 * py) / h + '%' }} />
    </div>
  )
}

export interface SpritePlayerProps extends PixelBase {
  frames: readonly PixelFrame[]
  fps?: number
  paused?: boolean
  mode?: 'loop' | 'pingpong' | 'once'
  startFrame?: number
  onFrameChange?: (index: number) => void
}
export function SpritePlayer({
  label,
  columns,
  rows,
  className,
  frames,
  fps = 6,
  paused = false,
  mode = 'loop',
  startFrame = 0,
  onFrameChange,
}: SpritePlayerProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [w, h] = dimensions(columns, rows)
  const n = frames.length,
    first = boundedIndex(startFrame, n)
  const [current, show] = useState(first)
  const index = boundedIndex(current, n)
  const step = useRef(first)
  const callback = useRef(onFrameChange)
  useEffect(() => {
    callback.current = onFrameChange
  }, [onFrameChange])
  useEffect(() => {
    show(first)
    step.current = first
  }, [n, mode, first])
  const animate = useMotionVisible(ref, !paused && n > 1)
  useEffect(() => {
    if (!animate || (mode === 'once' && step.current >= n - 1)) return
    const interval = setInterval(
      () => {
        const k = ++step.current
        const next = mode === 'pingpong' ? n - 1 - Math.abs((k % (2 * n - 2)) - n + 1) : k % n
        show(next)
        callback.current?.(next)
        if (mode === 'once' && next === n - 1) clearInterval(interval)
      },
      1000 / clamp(fps, 0.25, 60),
    )
    return () => clearInterval(interval)
  }, [animate, n, first, fps, mode])
  return (
    <div
      className={cx('lu-sprite', className)}
      ref={ref}
      style={{ aspectRatio: w + '/' + h }}
      data-frame={index}
      role="img"
      aria-label={label}
    >
      <Art frame={frames[index] ?? []} w={w} h={h} />
    </div>
  )
}

export type PadDirection = 'up' | 'right' | 'down' | 'left'
export interface DPadProps {
  label: string
  labels?: Record<PadDirection, string>
  onPress: (direction: PadDirection) => void
  repeat?: boolean
  disabled?: boolean
  className?: string
}
const arrows = ['up', 'right', 'down', 'left'] as const
export function DPad({ label, labels, onPress, repeat = true, disabled, className }: DPadProps) {
  const [active, set] = useState<PadDirection | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const press = useRef(onPress)
  useEffect(() => {
    press.current = onPress
  }, [onPress])
  const release = useCallback(() => {
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = null
    set(null)
  }, [])
  useEffect(() => {
    release()
    window.addEventListener('blur', release)
    document.addEventListener('visibilitychange', release)
    return () => {
      release()
      window.removeEventListener('blur', release)
      document.removeEventListener('visibilitychange', release)
    }
  }, [disabled, repeat, release])
  function down(direction: PadDirection) {
    if (disabled) return
    release()
    press.current(direction)
    set(direction)
    function more() {
      press.current(direction)
      timer.current = setTimeout(more, 92)
    }
    if (repeat) timer.current = setTimeout(more, 370)
  }
  return (
    <div
      role="group"
      aria-label={label}
      data-active={active ?? ''}
      className={cx('lu-pad', className)}
      onKeyDown={(e) => {
        const direction = arrows.find((d) => 'arrow' + d === e.key.toLowerCase())
        if (!direction || disabled || e.altKey || e.metaKey || e.ctrlKey) return
        e.preventDefault()
        if (!e.repeat) down(direction)
      }}
      onKeyUp={(e) => {
        if (e.key.startsWith('Arrow')) release()
      }}
      onBlur={release}
    >
      {arrows.map((d, i) => (
        <button
          type="button"
          disabled={disabled}
          key={d}
          data-side={d}
          aria-label={labels?.[d] ?? d}
          onPointerDown={(e) => {
            if (e.button === 0 && e.isPrimary !== false) {
              e.currentTarget.setPointerCapture?.(e.pointerId)
              down(d)
            }
          }}
          onLostPointerCapture={release}
          onPointerUp={release}
          onPointerCancel={release}
          onClick={(e) => {
            if (!e.detail) onPress(d)
          }}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true" style={{ transform: 'rotate(' + i * 90 + 'deg)' }}>
            <path d="M4 13 10 6 16 13Z" fill="currentColor" />
          </svg>
        </button>
      ))}
      <span aria-hidden="true" />
    </div>
  )
}

export interface MarqueeProps {
  label: string
  children: ReactNode
  speed?: number
  reverse?: boolean
  paused?: boolean
  defaultPaused?: boolean
  onPausedChange?: (value: boolean) => void
  fade?: boolean
  className?: string
}
export function Marquee({
  label,
  children,
  speed = 37,
  reverse = false,
  paused,
  defaultPaused = false,
  onPausedChange,
  fade = true,
  className,
}: MarqueeProps) {
  const ref = useRef<HTMLButtonElement>(null),
    lane = useRef<HTMLSpanElement>(null)
  const title = useId()
  const [stopped, pause] = useValue(paused, defaultPaused, onPausedChange)
  const [holding, hold] = useState(false)
  const dragged = useRef(false)
  const dx = useRef(0)
  const live = useMotionVisible(ref, !stopped && !holding)
  function paint(x: number) {
    const node = lane.current
    if (!node) return
    dx.current = wrap(x, node.scrollWidth / 2)
    node.style.transform = 'translate3d(' + -dx.current + 'px,0,0)'
  }
  useEffect(() => {
    if (!live) return
    let id = 0,
      prev = 0
    function frame(t: number) {
      if (prev)
        paint(dx.current + ((reverse ? -1 : 1) * clamp(speed, 0, 450) * Math.min(64, t - prev)) / 1000)
      prev = t
      id = requestAnimationFrame(frame)
    }
    id = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(id)
  }, [live, speed, reverse])
  const track = useTrack(
    false,
    (e) => {
      hold(true)
      dragged.current = false
      return { x: e.clientX, start: dx.current }
    },
    (s, e) => {
      if (Math.abs(e.clientX - s.x) > 5) dragged.current = true
      if (dragged.current) paint(s.start + s.x - e.clientX)
    },
    (s, cancel) => {
      if (cancel) paint(s.start)
      hold(false)
    },
  )
  return (
    <button
      type="button"
      {...track}
      ref={ref}
      className={cx('lu-marquee', className)}
      data-fade={fade}
      aria-pressed={stopped}
      aria-labelledby={title + ' ' + title + '-content'}
      onClick={(e) => {
        if (!e.detail || !dragged.current) pause(!stopped)
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          paint(dx.current + (e.key === 'ArrowRight' ? 36 : -36))
        }
      }}
    >
      <span id={title} className="lu-sr">
        {label}
      </span>
      <span ref={lane} className="lu-lane">
        <span id={title + '-content'}>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
    </button>
  )
}
