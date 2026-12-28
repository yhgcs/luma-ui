import { useEffect, useRef, useState, type PointerEvent as PointerInput, type RefObject } from 'react'
import { useDisplayEffect } from './precision.js'

export function useDimensions<T extends Element>(ref: RefObject<T | null>) {
  const [size, set] = useState({ width: 0, height: 0 })
  useDisplayEffect(() => {
    const el = ref.current
    if (!el) return
    function update() {
      if (!el) return
      const width = el.clientWidth,
        height = el.clientHeight
      set((s) => (s.width === width && s.height === height ? s : { width, height }))
    }
    update()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', update)
      return () => window.removeEventListener('resize', update)
    }
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return size
}

// Leave a complete still frame when offscreen, in a background tab or under reduced motion.
export function useMotionVisible<T extends Element>(ref: RefObject<T | null>, running: boolean) {
  const [animate, set] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !running) {
      set(false)
      return
    }
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    let visible = typeof IntersectionObserver === 'undefined'
    const update = () => set(!mq?.matches && !document.hidden && visible)
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver((entries) => {
            visible = !!entries.at(-1)?.isIntersecting
            update()
          })
    observer?.observe(el)
    update()
    mq?.addEventListener?.('change', update)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer?.disconnect()
      mq?.removeEventListener?.('change', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [ref, running])
  return running && animate
}

export type Contact = PointerInput<HTMLElement>
export function position(e: Contact) {
  const box = e.currentTarget.getBoundingClientRect()
  return [(e.clientX - box.left) / (box.width || 1), (e.clientY - box.top) / (box.height || 1)] as const
}

// Each gesture owns one pointer. Recover its starting value on loss of capture.
export function useTrack<T>(
  disabled: boolean,
  start: (e: Contact) => T,
  move: (data: T, e: Contact) => void,
  end?: (data: T, cancel: boolean, e: Contact) => void,
) {
  const touch = useRef<{ id: number; data: T } | null>(null)
  function done(e: Contact) {
    const active = touch.current
    if (!active || e.pointerId !== active.id) return
    touch.current = null
    e.currentTarget.removeAttribute('data-tracking')
    end?.(active.data, disabled || e.type !== 'pointerup', e)
  }
  return {
    onPointerDown(e: Contact) {
      if (disabled || touch.current || e.button !== 0) return
      e.currentTarget.setPointerCapture?.(e.pointerId)
      e.currentTarget.setAttribute('data-tracking', '')
      touch.current = { id: e.pointerId, data: start(e) }
    },
    onPointerMove(e: Contact) {
      const active = touch.current
      if (!disabled && active?.id === e.pointerId) move(active.data, e)
    },
    onPointerUp: done,
    onLostPointerCapture: done,
    onPointerCancel: done,
  }
}
export function wrap(n: number, limit: number) {
  return Number.isFinite(n) && limit > 0 ? ((n % limit) + limit) % limit : 0
}
