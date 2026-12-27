import { useEffect, useRef } from 'react'

export function reduced() {
  return (
    typeof window === 'undefined' || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )
}

// A single integrator tracks the latest target, including on high-frequency pointer devices.
// Short substeps prevent long frames from amplifying the spring's return velocity.
export function useSpringPosition() {
  const state = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    tx: 0,
    ty: 0,
    frame: 0,
    render: undefined as ((x: number, y: number) => void) | undefined,
  })
  useEffect(() => {
    const s = state.current
    return () => {
      if (s.frame) cancelAnimationFrame(s.frame)
      s.frame = 0
      s.render = undefined
    }
  }, [])
  return (x: number, y: number, render: (x: number, y: number) => void) => {
    const s = state.current
    s.tx = x
    s.ty = y
    s.render = render
    function rest() {
      Object.assign(s, { x: s.tx, y: s.ty, vx: 0, vy: 0, frame: 0 })
      s.render?.(s.x, s.y)
    }
    if (reduced() || typeof requestAnimationFrame === 'undefined') {
      if (s.frame) cancelAnimationFrame(s.frame)
      rest()
      return
    }
    if (s.frame) return
    let last = performance.now()
    function tick(t: number) {
      let delta = Math.min(0.05, Math.max(0, (t - last) / 1000))
      last = t
      while (delta > 0) {
        const dt = Math.min(delta, 0.008)
        s.vx += ((s.tx - s.x) * 580 - s.vx * 33) * dt
        s.vy += ((s.ty - s.y) * 580 - s.vy * 33) * dt
        s.x += s.vx * dt
        s.y += s.vy * dt
        delta -= dt
      }
      if (
        Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) + Math.abs(s.vx) + Math.abs(s.vy) < 0.003 ||
        reduced()
      ) {
        rest()
        return
      }
      s.render?.(s.x, s.y)
      s.frame = requestAnimationFrame(tick)
    }
    s.frame = requestAnimationFrame(tick)
  }
}

export const percent = (n: number) => Math.min(1, Math.max(0, Number.isFinite(n) ? n : 0))
