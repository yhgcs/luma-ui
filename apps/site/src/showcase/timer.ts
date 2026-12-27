export type Clock = { duration: number; remaining: number; deadline: number | null }
export const makeClock = (seconds: number): Clock => ({
  duration: seconds,
  remaining: seconds * 1000,
  deadline: null,
})
export function start(clock: Clock, time: number): Clock {
  if (clock.deadline !== null) return clock
  const remaining = clock.remaining || clock.duration * 1000
  return { ...clock, remaining, deadline: time + remaining }
}
export function tick(clock: Clock, time: number): Clock {
  if (clock.deadline === null) return clock
  const remaining = Math.max(0, Math.min(clock.remaining, clock.deadline - time))
  if (clock.remaining === remaining) return clock
  return { ...clock, remaining, deadline: remaining ? clock.deadline : null }
}
export function pause(clock: Clock, time: number): Clock {
  return { ...tick(clock, time), deadline: null }
}
export type Session = { at: number; duration: number }
export function isSessions(input: unknown): input is Session[] {
  return (
    Array.isArray(input) &&
    input.every((i) => i && Number.isFinite(i.at) && Number.isInteger(i.duration) && i.duration > 0)
  )
}
export function isFavorites(input: unknown): input is string[] {
  return Array.isArray(input) && input.every((i) => typeof i === 'string')
}
