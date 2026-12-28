import { useId, useRef } from 'react'
import { cx, clamp, useValue } from './internal.js'
import { Axis, boundedIndex, sliderAttributes, styleVars, type Scalar } from './precision.js'
import { scaleFor } from './gestures.js'
import { useTrack, wrap, position, useMotionVisible } from './surface.js'
import { seed, palette, Forest, Mountains, Shore } from './landscape.js'

export interface SkyProps {
  label?: string
  hour?: number
  weather?: 'clear' | 'cloudy' | 'rain' | 'snow'
  scene?: 'coast' | 'alpine' | 'sky'
  paused?: boolean
  className?: string
}
export function Sky({
  label,
  hour = 17.5,
  weather = 'clear',
  scene = 'coast',
  paused = false,
  className,
}: SkyProps) {
  const ref = useRef<HTMLDivElement>(null)
  const id = 'sky' + useId().replace(/:/g, '')
  const animate = useMotionVisible(ref, !paused)
  const h = wrap(hour, 24)
  const night = clamp((Math.abs(h - 12) - 5.8) / 2, 0, 1)
  const [top, mid, light, far, near] = palette(h, weather !== 'clear')
  const sun = clamp((h - 5) / 14, 0, 1)
  const moon = wrap(h - 18, 24) / 12
  const x = 68 + sun * 380,
    y = 158 - Math.sin(Math.PI * sun) * 124
  const snow = weather === 'snow',
    rain = weather === 'rain'
  const link = (part: string) => 'url(#' + id + part + ')'
  return (
    <div
      ref={ref}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={!label || undefined}
      className={cx('lu-sky', className)}
      data-still={!animate}
    >
      <svg
        viewBox="0 0 600 300"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        style={{ background: top }}
      >
        <defs>
          <linearGradient id={id + 'air'} x2="0" y2="1">
            <stop stopColor={top} />
            <stop offset=".46" stopColor={mid} />
            <stop offset=".66" stopColor={light} />
            <stop offset="1" stopColor={far} />
          </linearGradient>
          <linearGradient id={id + 'sea'} x2=".05" y2="1">
            <stop stopColor={light} />
            <stop offset=".23" stopColor={far} />
            <stop offset="1" stopColor={near} />
          </linearGradient>
          <radialGradient id={id + 'halo'}>
            <stop stopColor="#ffefa8" />
            <stop offset=".4" stopColor="#ffbd66" stopOpacity=".58" />
            <stop offset="1" stopColor="#ffb565" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={id + 'vapor'} x2="0" y2="1">
            <stop stopColor={light} />
            <stop offset="1" stopColor={light} stopOpacity=".14" />
          </linearGradient>
        </defs>
        <rect width="600" height="300" fill={link('air')} />
        <g opacity={night} fill="white">
          {Array.from({ length: 72 }, (_, i) => (
            <circle
              key={i}
              cx={600 * seed(i)}
              cy={seed(i + 272) * 132}
              r={seed(i + 19) * 0.94 + 0.3}
              opacity={seed(i + 23) * 0.9 + 0.1}
            />
          ))}
          <circle cx={110 + 380 * moon} cy={155 - 112 * Math.sin(moon * Math.PI)} r="11" fill="#fff6df" />
        </g>
        <g opacity={(1 - night) * (rain ? 0.3 : snow ? 0.48 : 1)}>
          <circle cx={x} cy={y} r="131" fill={link('halo')} />
          <circle cx={x} cy={y} r="17" fill="#fffee0" />
        </g>
        {Array.from({ length: weather === 'clear' ? 8 : 25 }, (_, i) => (
          <g
            key={i}
            transform={
              'translate(' +
              (-66 + seed(i + 77) * 692) +
              ' ' +
              (seed(i + 17) * 113 + 20) +
              ') scale(' +
              (seed(i + 28) * 1.1 + 0.55) +
              ' ' +
              (weather === 'clear' ? 0.3 : 1) +
              ')'
            }
          >
            <path
              className="lu-sky-cloud"
              opacity={(0.22 + seed(i + 5) * 0.48) * (1 - night * 0.8)}
              fill={link('vapor')}
              style={{ animationDelay: -29 * seed(i + 54) + 's' }}
              d="M-103 0Q-93 -7 -69 -7Q-64 -11 -48 -10Q-37 -18 -22 -17Q-8 -35 16 -15Q34 -18 45 -9Q73 -8 84 -1Q14 4 -103 0"
            />
          </g>
        ))}
        {scene !== 'sky' && (
          <>
            <Mountains near={near} far={far} snow={light} alpine={scene === 'alpine'} />
            {scene === 'alpine' ? (
              <Forest near={near} far={far} />
            ) : (
              <>
                <rect width="600" y="188" height="112" fill={link('sea')} />
                <g stroke={light} strokeLinecap="round">
                  {Array.from({ length: 84 }, (_, i) => {
                    const d = seed(i + 211),
                      px = i % 3 ? x + (seed(i + 8) - 0.5) * (29 + d * 182) : seed(i + 19) * 600
                    return (
                      <path
                        className="lu-sky-foam"
                        key={i}
                        style={{ animationDelay: -seed(i + 6) * 5 + 's' }}
                        d={'M' + px + ' ' + (190 + d * 110) + 'h' + (4 + seed(i + 90) * 39)}
                        strokeWidth={0.5 + seed(i + 7) * 1.4}
                        opacity={i % 3 ? 0.5 - night * 0.4 : 0.19}
                      />
                    )
                  })}
                </g>
                <Shore near={near} far={far} light={light} night={night} />
              </>
            )}
          </>
        )}
        {(rain || snow) &&
          Array.from({ length: 92 }, (_, i) => (
            <path
              key={i}
              className={rain ? 'lu-sky-rain' : 'lu-sky-snow'}
              style={{ animationDelay: -seed(i + 42) * (rain ? 0.92 : 8) + 's' }}
              d={
                'M' +
                seed(i + 38) * 660 +
                ' ' +
                (animate ? -12 : seed(i) * 300) +
                (rain ? 'l-3 10' : 'h.01')
              }
              stroke="#fff"
              strokeLinecap="round"
              opacity={0.25 + seed(i) * 0.6}
              strokeWidth={rain ? 0.8 : seed(i + 88) * 3 + 1}
            />
          ))}
      </svg>
    </div>
  )
}

export interface SunPathProps extends Omit<Scalar, 'min' | 'max'> {
  sunrise?: number
  sunset?: number
}
function hourText(n: number) {
  const minutes = Math.round(n * 60)
  return String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0')
}
export function SunPath({
  sunrise = 6,
  sunset = 18,
  step = 0.25,
  formatValue = hourText,
  ...props
}: SunPathProps) {
  const id = 'day' + useId().replace(/:/g, '')
  const scale = { ...props, step, min: 0, max: 24, formatValue }
  const { snap, toValue } = scaleFor(scale)
  const [current, change] = useValue(props.value, props.defaultValue ?? 10, props.onValueChange)
  const hour = snap(current),
    rise = clamp(sunrise, 0, 23),
    set = clamp(sunset, rise + 0.25, 24)
  const x = (n: number) => 12 + n * 12
  const y = (n: number) =>
    n < rise
      ? 89 + 25 * Math.sin(((1 - n / rise) * Math.PI) / 2)
      : n > set
        ? 89 + 25 * Math.sin((((n - set) / (24 - set)) * Math.PI) / 2)
        : 89 - 66 * Math.sin(((n - rise) / (set - rise)) * Math.PI)
  const curve = Array.from({ length: 97 }, (_, i) => (i ? 'L' : 'M') + x(i / 4) + ' ' + y(i / 4)).join('')
  const update = (fraction: number) => change(toValue((fraction * 312 - 12) / 288))
  const track = useTrack(
    !!props.disabled,
    (e) => {
      update(position(e)[0])
      return hour
    },
    (_, e) => update(position(e)[0]),
    (n, c) => {
      if (c) change(n)
    },
  )
  const day = hour >= rise && hour <= set
  return (
    <div
      className={cx('lu-sunpath', props.className)}
      {...track}
      {...sliderAttributes(scale, hour, change)}
    >
      <svg viewBox="0 0 312 138" aria-hidden="true" fill="none">
        <defs>
          <linearGradient id={id} x2="0" y2="1">
            <stop stopColor="#ffbc3e" stopOpacity=".5" />
            <stop offset="1" stopColor="#ff9e37" stopOpacity=".02" />
          </linearGradient>
          <clipPath id={id + 'day'}>
            <rect width="312" height="89" />
          </clipPath>
        </defs>
        <path d="M12 89H300" stroke="currentColor" opacity=".45" />
        <path d={curve} stroke="currentColor" strokeDasharray="3 4" strokeWidth="1.5" opacity=".7" />
        <g clipPath={'url(#' + id + 'day)'}>
          <path d={curve + 'V132H12Z'} fill={'url(#' + id + ')'} />
          <path d={curve} stroke="#f8a633" strokeWidth="2" />
        </g>
        {[rise, set].map((n) => (
          <circle key={n} cx={x(n)} cy="89" r="3" fill="currentColor" />
        ))}
        <path
          d={'M' + x(hour) + ' ' + y(hour) + 'V126'}
          stroke="currentColor"
          strokeDasharray="2 4"
          opacity=".5"
        />
        <g
          className="lu-sunpath-knob"
          style={{ transform: 'translate(' + x(hour) + 'px,' + y(hour) + 'px)' }}
        >
          <circle r="12" fill={day ? '#ffb42e' : '#7383d3'} stroke="white" strokeWidth="2" />
          {day ? (
            <circle r="6" fill="#fffbd0" />
          ) : (
            <path d="M0 -7A7 7 0 1 0 7 2Q-3 3 0 -7" fill="white" />
          )}
        </g>
        <text x="12" y="136" fill="currentColor" fontSize="11">
          {hourText(rise)}
        </text>
        <text x="300" textAnchor="end" y="136" fill="currentColor" fontSize="11">
          {hourText(set)}
        </text>
      </svg>
    </div>
  )
}

export interface WindRoseProps {
  label: string
  data: readonly number[]
  labels?: readonly string[]
  value?: number
  defaultValue?: number
  onValueChange?: (index: number) => void
  formatValue?: (index: number, value: number) => string
  accent?: string
  disabled?: boolean
  className?: string
}
export function WindRose({
  data,
  labels,
  defaultValue = 0,
  accent = 'var(--lu-accent)',
  ...props
}: WindRoseProps) {
  const [raw, change] = useValue(props.value, defaultValue, props.onValueChange)
  const size = data.length,
    step = 360 / (size || 1),
    index = boundedIndex(raw, size)
  const values = data.map((n) => Math.max(0, Number.isFinite(n) ? n : 0)),
    max = values.reduce((a, b) => Math.max(a, b), 0) || 1
  const name = (i: number) => labels?.[i] ?? Math.round(i * step) + '°'
  const scale = {
    label: props.label,
    disabled: props.disabled || !size,
    min: 0,
    max: Math.max(0, size - 1),
    formatValue: (n: number) =>
      props.formatValue?.(n, values[n] ?? 0) ?? name(n) + ' · ' + (values[n] ?? 0),
  }
  function pick([x, y]: readonly [number, number]) {
    if (Math.hypot(x - 0.5, y - 0.5) > 0.07)
      change(wrap(Math.round((Math.atan2(x - 0.5, 0.5 - y) * 180) / Math.PI / step), size))
  }
  const track = useTrack(
    scale.disabled,
    (e) => {
      pick(position(e))
      return index
    },
    (_, e) => pick(position(e)),
    (n, c) => {
      if (c) change(n)
    },
  )
  const half = (Math.min(74, step * 0.428) * Math.PI) / 180
  return (
    <div
      className={cx('lu-rose', props.className)}
      {...sliderAttributes(scale, index, change)}
      {...track}
    >
      <svg viewBox="-110 -110 220 220" fill="none" aria-hidden="true">
        {[22, 42, 62, 82].map((n) => (
          <circle
            key={n}
            r={n}
            stroke="currentColor"
            opacity=".21"
            strokeDasharray={n === 82 ? undefined : '2 3'}
          />
        ))}
        {values.map((n, i) => {
          const r = 13 + (69 * n) / max,
            w = r * Math.sin(half),
            y = -r * Math.cos(half)
          return (
            <g transform={'rotate(' + i * step + ')'} key={i}>
              <path
                className="lu-rose-petal"
                d={'M0 0L' + -w + ' ' + y + 'A' + r + ' ' + r + ' 0 0 1 ' + w + ' ' + y + 'Z'}
                fill={accent}
                opacity={index === i ? 1 : 0.17 + (0.35 * n) / max}
              />
              {i % Math.ceil(size / 8) === 0 && (
                <text
                  transform={'translate(0 -96) rotate(' + -i * step + ')'}
                  y="4"
                  textAnchor="middle"
                  fontSize={10.5}
                  fill="currentColor"
                  fontWeight={index === i ? 700 : 500}
                >
                  {name(i)}
                </text>
              )}
            </g>
          )
        })}
        {size > 0 && (
          <g style={{ transform: 'rotate(' + index * step + 'deg)' }} className="lu-rose-needle">
            <path d="M-4 -84 0 -90 4 -84Z" fill="currentColor" />
          </g>
        )}
        <circle r="10" fill={accent} stroke="#fff" strokeWidth="3" />
      </svg>
    </div>
  )
}

export interface RangeBrushProps {
  labels: readonly [string, string]
  data: readonly number[]
  value?: readonly [number, number]
  defaultValue?: readonly [number, number]
  onValueChange?: (value: [number, number]) => void
  formatValue?: (index: number) => string
  accent?: string
  disabled?: boolean
  className?: string
}
export function RangeBrush({
  data,
  labels,
  value,
  defaultValue,
  onValueChange,
  formatValue,
  disabled,
  accent = 'var(--lu-accent)',
  className,
}: RangeBrushProps) {
  const last = Math.max(0, data.length - 1)
  const [raw, update] = useValue<readonly [number, number]>(value, defaultValue ?? [0, last], (next) =>
    onValueChange?.([...next]),
  )
  const low = boundedIndex(Math.min(...raw), data.length),
    high = boundedIndex(Math.max(...raw), data.length)
  const stop = disabled || !last
  const samples = data.map((n) => (Number.isFinite(n) ? n : 0))
  const min = samples.reduce((a, b) => Math.min(a, b), samples[0] ?? 0),
    max = samples.reduce((a, b) => Math.max(a, b), samples[0] ?? 0)
  const at = (n: number) => n / (last || 1)
  const path = samples
    .map((v, i) => (i ? 'L' : 'M') + at(i) * 300 + ' ' + (64 - ((v - min) / (max - min || 1)) * 55))
    .join('')
  function set(a: number, b: number) {
    if (a !== low || b !== high) update([a, b])
  }
  const track = useTrack(
    stop,
    (e) => {
      const [x] = position(e),
        start = Math.round(x * last)
      const slop = Math.min((high - low) * 0.38, (12 * last) / Math.max(1, e.currentTarget.clientWidth))
      const mode = x * last <= low + slop ? 'low' : x * last >= high - slop ? 'high' : 'move'
      if (mode === 'low') set(clamp(start, 0, high), high)
      if (mode === 'high') set(low, clamp(start, low, last))
      return { low, high, start, mode }
    },
    (s, e) => {
      const end = boundedIndex(position(e)[0] * last, data.length)
      if (s.mode === 'move') {
        const delta = clamp(end - s.start, -s.low, last - s.high)
        set(s.low + delta, s.high + delta)
      } else if (s.mode === 'low') set(Math.min(end, s.high), s.high)
      else set(s.low, Math.max(end, s.low))
    },
    (s, c) => {
      if (c) set(s.low, s.high)
    },
  )
  return (
    <div
      className={cx('lu-brush', className)}
      {...track}
      style={styleVars({
        '--lu-brush': accent,
        '--lu-from': at(low) * 100 + '%',
        '--lu-to': at(high) * 100 + '%',
      })}
    >
      <svg viewBox="0 0 300 72" preserveAspectRatio="none" aria-hidden="true">
        {path && (
          <>
            <path d={path + 'V72H0Z'} fill={accent} opacity=".28" />
            <path
              d={path}
              fill="none"
              stroke={accent}
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </>
        )}
      </svg>
      <div className="lu-brush-range" aria-hidden="true" />
      <Axis
        label={labels[0]}
        min={0}
        max={high}
        disabled={stop}
        value={low}
        formatValue={formatValue}
        onValueChange={(n) => set(n, high)}
      />
      <Axis
        label={labels[1]}
        min={low}
        max={last}
        disabled={stop}
        value={high}
        formatValue={formatValue}
        onValueChange={(n) => set(low, n)}
      />
    </div>
  )
}
