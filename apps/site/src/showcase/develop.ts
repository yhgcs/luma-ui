export interface Grade {
  exposure: number
  contrast: number
  saturation: number
  warmth: number
  vignette: number
  levels: readonly [number, number]
}
export const neutral: Grade = {
  exposure: 0,
  contrast: 0,
  saturation: 0,
  warmth: 0,
  vignette: 0,
  levels: [0, 255],
}
export const looks: { label: string; grade: Grade }[] = [
  { label: '原色', grade: neutral },
  {
    label: '暖调',
    grade: {
      ...neutral,
      exposure: 16,
      contrast: 9,
      saturation: 25,
      warmth: 41,
      vignette: 9,
      levels: [4, 247],
    },
  },
  {
    label: '青橙',
    grade: {
      ...neutral,
      exposure: 9,
      contrast: 18,
      saturation: 54,
      warmth: -39,
      vignette: 22,
      levels: [5, 242],
    },
  },
  {
    label: '黑白',
    grade: { ...neutral, exposure: 24, contrast: 23, saturation: -100, vignette: 32, levels: [12, 249] },
  },
]
export const controls = [
  { key: 'exposure', label: '曝光', min: -100, max: 100 },
  { key: 'contrast', label: '对比度', min: -100, max: 100 },
  { key: 'saturation', label: '饱和度', min: -100, max: 100 },
  { key: 'warmth', label: '色温', min: -100, max: 100 },
  { key: 'vignette', label: '暗角', min: 0, max: 100 },
] as const
export function eq(a: Grade, b: Grade) {
  return (
    controls.every(({ key }) => a[key] === b[key]) &&
    a.levels[0] === b.levels[0] &&
    a.levels[1] === b.levels[1]
  )
}

export interface GradeHistory {
  list: Grade[]
  at: number
  batch?: number
}
export type Edit = 'undo' | 'redo' | { patch: Partial<Grade>; batch?: number }
export const initialGrade: GradeHistory = { list: [neutral, looks[1].grade], at: 1 }
export function edit(state: GradeHistory, action: Edit): GradeHistory {
  const { list, at } = state
  if (action === 'undo') return { list, at: Math.max(0, at - 1) }
  if (action === 'redo') return { list, at: Math.min(list.length - 1, at + 1) }
  const next = { ...list[at], ...action.patch }
  if (eq(next, list[at])) return state
  // Pointer drags count as a single adjustment. A new branch discards the redo queue.
  const limit = action.batch !== undefined && action.batch === state.batch ? at : at + 1
  const previous = list.slice(0, limit).slice(-50)
  if (previous.length && eq(next, previous[previous.length - 1]))
    return { list: previous, at: previous.length - 1 }
  return { list: [...previous, next], at: previous.length, batch: action.batch }
}

// A single pixel pipeline for thumbnails, the split view and the exported file.
// Callers pass a fresh or reusable destination buffer. The original is never modified.
export function develop(
  source: Uint8ClampedArray,
  output: Uint8ClampedArray,
  width: number,
  grade: Grade,
) {
  const [low, high] = grade.levels
  const gain = (Math.pow(2, grade.exposure / 86) * 255) / Math.max(1, high - low)
  const k = 1 + grade.contrast * 0.008
  const saturation = 1 + grade.saturation * 0.01
  const warmth = grade.warmth * 0.003
  const edge = grade.vignette / 125
  const height = source.length / (4 * width)
  const xs = new Float32Array(width)
  for (let x = 0; x < width; x++) xs[x] = ((x + 0.5) / width - 0.5) ** 2
  for (let y = 0, i = 0; y < height; y++) {
    const dy = ((y + 0.5) / height - 0.5) ** 2
    for (let x = 0; x < width; x++, i += 4) {
      const r = source[i],
        g = source[i + 1],
        b = source[i + 2]
      const luma = r * 0.2126 + g * 0.7152 + b * 0.0722
      const mix = luma * (1 - saturation)
      const factor = 1 - edge * Math.min(1, 4 * (dy + xs[x]) ** 2)
      const scale = gain * k * factor
      const base = (mix - low) * scale + 128 * (1 - k) * factor
      const tint = warmth * (luma + 54) * factor * saturation
      output[i] = r * saturation * scale + base + tint
      output[i + 1] = g * saturation * scale + base + tint * 0.15
      output[i + 2] = b * saturation * scale + base - tint
      output[i + 3] = source[i + 3]
    }
  }
}
export function histogram(image: Uint8ClampedArray) {
  const buckets = [new Uint32Array(68), new Uint32Array(68), new Uint32Array(68)]
  for (let i = 0; i < image.length; i += 40) {
    for (let c = 0; c < 3; c++) buckets[c][Math.floor((image[i + c] * 68) / 256)]++
  }
  const max = Math.max(1, ...buckets.map((bins) => Math.max(...bins)))
  return buckets.map(
    (bins) =>
      'M0 60 ' +
      Array.from(bins, (n, i) => 'L' + i * 4 + ' ' + (60 - 59 * Math.sqrt(n / max)).toFixed(1)).join(
        ' ',
      ) +
      ' L268 60Z',
  )
}
export async function readImage(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  const { naturalWidth: w, naturalHeight: h } = image
  if (!w || !h || w * h > 48000000 || w / h > 8 || h / w > 8)
    throw Error('请选择小于 4800 万像素，长宽比在 1∶8 至 8∶1 之间的照片')
  const canvas = document.createElement('canvas')
  function raster(longest: number) {
    const ratio = Math.min(1, longest / Math.max(w, h))
    canvas.width = Math.max(1, Math.round(w * ratio))
    canvas.height = Math.max(1, Math.round(h * ratio))
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    return ctx.getImageData(0, 0, canvas.width, canvas.height)
  }
  const original = raster(2560)
  const preview = Math.max(w, h) > 1536 ? raster(1536) : original
  return { original, preview, thumbnail: raster(176) }
}
export type Photo = Awaited<ReturnType<typeof readImage>>

export function paint(canvas: HTMLCanvasElement, frame: ImageData, grade?: Grade) {
  if (canvas.width !== frame.width) canvas.width = frame.width
  if (canvas.height !== frame.height) canvas.height = frame.height
  const ctx = canvas.getContext('2d')!
  if (!grade) {
    ctx.putImageData(frame, 0, 0)
    return frame
  }
  const adjusted = ctx.createImageData(frame.width, frame.height)
  develop(frame.data, adjusted.data, frame.width, grade)
  ctx.putImageData(adjusted, 0, 0)
  return adjusted
}
export async function savePhoto(photo: Photo, grade: Grade, filename: string, format: string) {
  const canvas = document.createElement('canvas')
  paint(canvas, photo.original, grade)
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, format === 'jpg' ? 'image/jpeg' : 'image/png', 0.95),
  )
  if (!blob) throw Error('导出失败')
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.download = filename + '-lenso.' + format
  link.href = url
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30000)
}
