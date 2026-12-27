import { useEffect, useState } from 'react'

// Keep the examples useful even in a sandboxed or private tab without storage.
export function useSaved<T>(name: string, fallback: T, valid: (data: unknown) => data is T) {
  const key = 'luma:case:' + name
  const [value, change] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      const parsed: unknown = raw && JSON.parse(raw)
      if (valid(parsed)) return parsed
    } catch {
      /* Use the in-memory default. */
    }
    return fallback
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* Private browsing. */
    }
  }, [value, key])
  return [value, change] as const
}
export const isFlag = (value: unknown): value is boolean => typeof value === 'boolean'
