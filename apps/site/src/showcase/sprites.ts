import type { PadDirection, PixelFrame } from 'luma-kit-react'

export const colors = [
  '#30283f',
  '#fff8dc',
  '#fabe3d',
  '#f7882e',
  '#ff6989',
  '#8c5ed3',
  '#5959da',
  '#48bad0',
  '#76d599',
  '#bb6845',
]
export const side = 16
export const blank = (): string[] => Array(side * side).fill('')
export type SpriteBook = { frames: readonly PixelFrame[]; index: number; fps: number }
export function validBook(v: unknown): v is SpriteBook {
  if (!v || typeof v !== 'object') return false
  const { index, fps, frames } = v as SpriteBook
  return (
    Array.isArray(frames) &&
    frames.length > 0 &&
    frames.length <= 12 &&
    Number.isInteger(index) &&
    index >= 0 &&
    index < frames.length &&
    Number.isInteger(fps) &&
    fps > 0 &&
    fps <= 20 &&
    frames.every(
      (f) => Array.isArray(f) && f.length === 256 && f.every((x) => x === '' || colors.includes(x)),
    )
  )
}
const mascot = [
  '....00...00.....',
  '...0220.0220....',
  '...023000320....',
  '...022222220....',
  '..02222222220...',
  '..02002220020...',
  '..02421112420...',
  '..02211011220...',
  '...022111220.00.',
  '...022222220020.',
  '...030333030020.',
  '...022111222030.',
  '...03022203000..',
  '....00...00.....',
]
export function cat(frame: number) {
  const pixels = blank(),
    lift = [0, -1, -2, -2, -1, 0][frame] ?? 0
  const set = (x: number, y: number, c: number) => {
    pixels[y * side + x] = colors[c] ?? ''
  }
  mascot.forEach((row, y) =>
    Array.from(row, (c, x) => {
      if (c !== '.') set(x, y + 2 + lift, Number(c))
    }),
  )
  if (frame === 5) {
    ;[4, 5, 9, 10].forEach((x) => set(x, 7, 2))
    set(5, 8, 0)
    set(9, 8, 0)
  }
  if (frame > 1 && frame < 5) {
    set(13, 4, 4)
    set(15, 4, 4)
    set(14, 5, 4)
    set(14, 6, 4)
    set(13, 5, 4)
    set(15, 5, 4)
  }
  if (frame === 1 || frame === 4)
    [0, 1, 2].forEach((x) => {
      set(x, 3, 3)
      set(1, 2 + x, 3)
    })
  return pixels
}
export const starter: SpriteBook = {
  frames: Array.from({ length: 6 }, (_, i) => cat(i)),
  fps: 6,
  index: 0,
}

export function shift(frame: PixelFrame, direction: PadDirection) {
  const dx = direction === 'left' ? -1 : direction === 'right' ? 1 : 0
  const dy = direction === 'up' ? -1 : direction === 'down' ? 1 : 0
  const pixels = blank()
  frame.forEach((color, i) => {
    const x = ((i % side) + dx + side) % side,
      y = (Math.floor(i / side) + dy + side) % side
    pixels[y * side + x] = color
  })
  return pixels
}
export function frameChange(book: SpriteBook, action: 'copy' | 'remove' | 'add') {
  const { frames, index } = book
  if ((action === 'remove' && frames.length === 1) || (action !== 'remove' && frames.length >= 12))
    return book
  const next = frames.slice()
  if (action === 'remove') next.splice(index, 1)
  else next.splice(index + 1, 0, action === 'copy' ? frames[index] : blank())
  return {
    ...book,
    frames: next,
    index: action === 'remove' ? Math.min(index, next.length - 1) : index + 1,
  }
}

export function animation(book: SpriteBook) {
  if (!validBook(book)) throw new Error('Invalid pixels')
  const n = book.frames.length
  const body = book.frames
    .map((frame, i) => {
      const css =
        n === 1
          ? ''
          : '<style>@keyframes f' +
            i +
            '{0%,100%{opacity:0}' +
            (i * 100) / n +
            '%{opacity:1}' +
            ((i + 1) * 100) / n +
            '%{opacity:0}} @media(prefers-reduced-motion:no-preference){#f' +
            i +
            '{animation:f' +
            i +
            ' ' +
            n / book.fps +
            's steps(1,end) infinite}}</style>'
      const pixels = frame
        .map((color, k) =>
          color
            ? '<path fill="' + color + '" d="M' + (k % side) + ' ' + Math.floor(k / side) + 'h1v1h-1Z"/>'
            : '',
        )
        .join('')
      return css + '<g id="f' + i + '" opacity="' + (i ? 0 : 1) + '">' + pixels + '</g>'
    })
    .join('')
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="320" height="320" shape-rendering="crispEdges">' +
    body +
    '</svg>'
  )
}
export function exportSprite(book: SpriteBook, animated: boolean) {
  const a = document.createElement('a')
  a.download = animated ? 'Pico.svg' : 'Pico-sheet.png'
  if (animated) {
    a.href = URL.createObjectURL(new Blob([animation(book)], { type: 'image/svg+xml' }))
    setTimeout(() => URL.revokeObjectURL(a.href), 30000)
  } else {
    const canvas = document.createElement('canvas'),
      scale = 12
    canvas.width = book.frames.length * side * scale
    canvas.height = side * scale
    const ctx = canvas.getContext('2d')
    if (!ctx) throw Error('Canvas unavailable')
    book.frames.forEach((frame, j) =>
      frame.forEach((c, i) => {
        if (!c) return
        ctx.fillStyle = c
        ctx.fillRect((j * side + (i % side)) * scale, Math.floor(i / side) * scale, scale, scale)
      }),
    )
    a.href = canvas.toDataURL()
  }
  a.click()
}
