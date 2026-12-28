import { useEffect, useId, useRef, useState, type ReactNode, type KeyboardEvent } from 'react'
import { cx, clamp, useValue } from './internal.js'
import { styleVars, useDisplayEffect } from './precision.js'
import { useTrack, useDimensions, useMotionVisible, wrap } from './surface.js'
import { projector, paintRings, randomSource, type Surface } from './sphere.js'
export type { Surface }

interface Bearing {
  label: string
  value?: number
  defaultValue?: number
  onValueChange?: (degrees: number) => void
  disabled?: boolean
  className?: string
}
function useBearing({ value, defaultValue = 0, onValueChange, disabled, label }: Bearing, scale: number) {
  const [raw, change] = useValue(value, defaultValue, onValueChange)
  const degree = Math.round(wrap(raw, 360)) % 360
  const turn = (n: number) => change(wrap(Math.round(n), 360))
  const drag = useTrack(
    !!disabled,
    (e) => ({ x: e.clientX, start: degree, width: e.currentTarget.clientWidth || 1 }),
    (s, e) => turn(s.start + ((s.x - e.clientX) * scale) / s.width),
    (s, cancel) => {
      if (cancel) turn(s.start)
    },
  )
  return {
    degree,
    bind: {
      ...drag,
      role: 'slider',
      tabIndex: disabled ? -1 : 0,
      'aria-label': label,
      'aria-disabled': disabled,
      'aria-valuemin': 0,
      'aria-valuemax': 359,
      'aria-valuenow': degree,
      'aria-valuetext': degree + '°',
      onKeyDown(e: KeyboardEvent) {
        if (disabled || e.altKey || e.ctrlKey || e.metaKey) return
        const map: Record<string, number> = {
          ArrowRight: 1,
          ArrowLeft: -1,
          ArrowUp: 1,
          ArrowDown: -1,
          PageUp: 15,
          PageDown: -15,
          Home: -degree,
          End: 359 - degree,
        }
        if (typeof map[e.key] !== 'number') return
        e.preventDefault()
        turn(degree + map[e.key])
      },
    },
  }
}

export interface PlanetProps extends Bearing {
  surface?: Surface
  rings?: boolean
  size?: number
}
export function Planet({
  surface = 'gas',
  rings = surface === 'gas',
  size = 360,
  ...props
}: PlanetProps) {
  const { degree, bind } = useBearing(props, 245)
  const ref = useRef<HTMLCanvasElement>(null)
  const { width } = useDimensions(ref)
  const render = useRef<((degree: number) => void) | null>(null)
  const diameter = Math.min(
    960,
    Math.max(
      0,
      Math.round(
        width *
          (rings ? 0.526 : 0.772) *
          Math.min(typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1, 2),
      ),
    ),
  )
  useEffect(() => {
    if (!ref.current || diameter < 1) return
    const canvas = ref.current,
      ctx = canvas.getContext('2d')
    if (!ctx) return
    canvas.width = Math.round(diameter * (rings ? 1.9 : 1.295))
    canvas.height = Math.round(diameter * 1.24)
    const radius = diameter / 2
    const renderSphere = projector(diameter, surface, rings)
    const frame = ctx.createImageData(diameter, diameter)
    // Render the two halves of the ring once and composite around the curved limb.
    function layer(front: boolean) {
      const layer = document.createElement('canvas')
      layer.width = canvas.width
      layer.height = canvas.height
      const c = layer.getContext('2d')!
      c.translate(layer.width / 2, layer.height / 2)
      if (!front) {
        const g = c.createRadialGradient(0, 0, radius * 0.94, 0, 0, radius * 1.24)
        g.addColorStop(0, surface === 'ice' ? '#72c9ff55' : '#ff986644')
        g.addColorStop(1, '#7663ff00')
        c.fillStyle = g
        c.fillRect(-layer.width / 2, -layer.height / 2, layer.width, layer.height)
      }
      if (rings) paintRings(c, radius, front, surface === 'ice')
      return layer
    }
    const back = layer(false),
      front = layer(true)
    const globe = document.createElement('canvas')
    globe.width = diameter
    globe.height = diameter
    const disk = globe.getContext('2d')!
    render.current = (angle) => {
      renderSphere(frame.data, angle)
      disk.putImageData(frame, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(back, 0, 0)
      ctx.drawImage(globe, Math.round(canvas.width / 2 - radius), Math.round(canvas.height / 2 - radius))
      ctx.drawImage(front, 0, 0)
    }
    return () => {
      render.current = null
    }
  }, [diameter, surface, rings])
  useEffect(() => {
    render.current?.(degree)
  }, [degree, diameter, surface, rings])
  return (
    <canvas
      ref={ref}
      {...bind}
      className={cx('lu-planet', props.className)}
      style={{ width: clamp(size, 64, 2048), aspectRatio: (rings ? 1.9 : 1.295) + '/1.24' }}
    />
  )
}

export interface CompassProps extends Bearing {
  directions?: readonly [string, string, string, string]
}
export function Compass({ directions = ['N', 'E', 'S', 'W'], ...props }: CompassProps) {
  const { degree, bind } = useBearing(props, 110)
  const tick = Math.floor(degree / 5)
  return (
    <div {...bind} dir="ltr" className={cx('lu-compass', props.className)}>
      <b aria-hidden="true">{String(degree).padStart(3, '0')}°</b>
      <div aria-hidden="true">
        {Array.from({ length: 29 }, (_, i) => {
          const step = (i - 14 + tick) * 5,
            n = wrap(step, 360)
          return (
            <span key={n} style={{ left: 50 + (step - degree) * 0.8 + '%' }} data-major={n % 15 === 0}>
              {n % 30 === 0 && <strong>{n % 90 === 0 ? directions[n / 90] : n}</strong>}
            </span>
          )
        })}
      </div>
    </div>
  )
}

export interface StarfieldProps {
  count?: number
  speed?: number
  color?: string
  paused?: boolean
  interactive?: boolean
  className?: string
}
export function Starfield({
  count = 160,
  speed = 1,
  color = '#e2eeff',
  paused = false,
  interactive = true,
  className,
}: StarfieldProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const { width, height } = useDimensions(ref)
  const animate = useMotionVisible(ref, !paused && speed > 0)
  const cursor = useRef([0.5, 0.5]),
    phase = useRef(0)
  useEffect(() => {
    const el = ref.current
    if (!el || !width || !height) return
    const c = el.getContext('2d')
    if (!c) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    el.width = width * dpr
    el.height = height * dpr
    c.scale(dpr, dpr)
    const random = randomSource(71)
    const stars = Array.from({ length: clamp(Math.round(count), 0, 2000) }, () => [
      random() - 0.5,
      random() - 0.5,
      random(),
      random(),
    ])
    let id = 0,
      previous = 0,
      x = 0.5,
      y = 0.5
    function frame(t: number) {
      const dt = previous ? Math.min(50, t - previous) : 0
      previous = t
      phase.current += dt * clamp(speed, 0, 12) * 0.000095
      x += (cursor.current[0] - x) * 0.046
      y += (cursor.current[1] - y) * 0.046
      c!.clearRect(0, 0, width, height)
      c!.strokeStyle = color
      c!.lineCap = 'round'
      for (const [a, b, depth, scale] of stars) {
        const z = 1 - wrap(depth + phase.current, 1)
        const dx = (width * a) / z,
          dy = (height * b) / z
        const u = x * width + dx,
          v = y * height + dy
        if (u < -4 || u > width + 4 || v < -4 || v > height + 4) continue
        const length = animate ? Math.min(0.24, (speed * speed * 0.0025) / z) : 0
        c!.lineWidth = clamp((0.4 + scale * 1.2) / z, 0.5, 3)
        c!.globalAlpha = clamp((1 - z) * 4, 0.075, 1) * (0.44 + scale * 0.56)
        c!.beginPath()
        c!.moveTo(u, v)
        c!.lineTo(u + 0.01 - dx * length, v + 0.01 - dy * length)
        c!.stroke()
      }
      if (animate) id = requestAnimationFrame(frame)
    }
    frame(0)
    return () => cancelAnimationFrame(id)
  }, [width, height, animate, count, color, speed])
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={cx('lu-stars', className)}
      onPointerMove={(e) => {
        if (!interactive || !animate) return
        const r = e.currentTarget.getBoundingClientRect()
        cursor.current = [
          0.33 + (0.34 * (e.clientX - r.left)) / r.width,
          0.33 + (0.34 * (e.clientY - r.top)) / r.height,
        ]
      }}
      onPointerLeave={() => {
        cursor.current = [0.5, 0.5]
      }}
    />
  )
}

export interface RadialMenuProps {
  label: string
  trigger?: ReactNode
  items: readonly { id: string; label: string; icon?: ReactNode; disabled?: boolean }[]
  onSelect: (id: string) => void
  radius?: number
  className?: string
}
export function RadialMenu({ label, trigger, items, onSelect, radius = 78, className }: RadialMenuProps) {
  const root = useRef<HTMLButtonElement>(null),
    dialog = useRef<HTMLDialogElement>(null)
  const [shown, show] = useState(false)
  const id = useId()
  const allowed = items.filter((i) => !i.disabled)
  function choices() {
    return Array.from(dialog.current?.querySelectorAll<HTMLButtonElement>('[data-command]:enabled') ?? [])
  }
  useDisplayEffect(() => {
    const el = dialog.current,
      button = root.current
    if (!el || !button) return
    if (!shown) {
      if (el.open) {
        el.close()
        // Restore after the commit. During layout cleanup React can restore the
        // outgoing command's focus over a premature call to button.focus().
        if (!document.activeElement?.closest('dialog[open]')) button.focus({ preventScroll: true })
      }
      return
    }
    const place = () => {
      const box = button.getBoundingClientRect()
      const w = el.offsetWidth / 2 + 6
      el.style.left = clamp(box.left + box.width / 2, w, window.innerWidth - w) + 'px'
      el.style.top = clamp(box.top + box.height / 2, w, window.innerHeight - w) + 'px'
    }
    if (!el.open) el.showModal()
    place()
    choices()[0]?.focus({ preventScroll: true })
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('resize', place)
    }
  }, [shown])
  function navigate(e: KeyboardEvent) {
    const list = choices(),
      i = list.indexOf(document.activeElement as HTMLButtonElement)
    const index: Record<string, number> = {
      ArrowLeft: i - 1,
      ArrowUp: i - 1,
      ArrowRight: i + 1,
      ArrowDown: i + 1,
      Home: 0,
      End: list.length - 1,
    }
    if (typeof index[e.key] !== 'number') return
    e.preventDefault()
    list[wrap(index[e.key], list.length)]?.focus()
  }
  return (
    <div className={cx('lu-radial', className)}>
      <button
        type="button"
        ref={root}
        aria-haspopup="dialog"
        aria-controls={id}
        aria-expanded={shown}
        aria-label={label}
        disabled={!allowed.length}
        onClick={() => show(true)}
      >
        {trigger ?? '+'}
      </button>
      <dialog
        id={id}
        ref={dialog}
        aria-label={label}
        onKeyDown={navigate}
        style={styleVars({ '--lu-orbit': clamp(radius, 60, 130) + 'px' })}
        onCancel={(e) => {
          e.preventDefault()
          show(false)
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) show(false)
        }}
      >
        {items.map((item, i) => {
          const a = (i * Math.PI * 2) / items.length
          return (
            <button
              type="button"
              data-command=""
              key={item.id}
              aria-label={item.label}
              title={item.label}
              disabled={item.disabled}
              onClick={() => {
                show(false)
                onSelect(item.id)
              }}
              style={styleVars({ '--ox': Math.sin(a), '--oy': -Math.cos(a), '--lag': i * 32 + 'ms' })}
            >
              {item.icon ?? item.label}
            </button>
          )
        })}
        <button type="button" aria-label={label} onClick={() => show(false)}>
          ×
        </button>
      </dialog>
    </div>
  )
}
