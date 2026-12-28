import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { KineticType } from 'luma-kit-react'
import { ease, inks, ribbon, seconds, type Design } from './poster'

const samples = Array.from({ length: 41 }, (_, i) => i / 40)
const svgNS = 'http://www.w3.org/2000/svg'

// Render the actual component into a detached tree to sample its local transforms.
// This also keeps grapheme boundaries (combining marks, emoji) identical to the editor.
function sampleLetters(design: Design) {
  const host = document.createElement('div')
  const root = createRoot(host)
  try {
    flushSync(() =>
      root.render(
        samples.map((t) => (
          <KineticType
            key={t}
            effect={design.effect}
            text={design.title}
            progress={ease(design.curve, t)}
            amplitude={0.75}
          />
        )),
      ),
    )
    return Array.from(host.children, (row) =>
      Array.from(row.children, (letter) => (letter as HTMLElement).style.transform),
    )
  } finally {
    root.unmount()
  }
}

export function posterSVG(stage: HTMLElement, design: Design, animated: boolean) {
  const svg = stage.querySelector('svg.fo-art')!.cloneNode(true) as SVGSVGElement
  svg.setAttribute('width', '1600')
  svg.setAttribute('height', '2000')
  svg.removeAttribute('class')
  svg.removeAttribute('aria-hidden')
  const css: string[] = []
  function animate(el: SVGElement, name: string, at: (t: number, i: number) => string) {
    if (!animated) return
    const keys = samples.map((t, i) => t * 100 + '%{transform:' + at(t, i) + '}').join('')
    css.push(
      '@keyframes ' +
        name +
        '{' +
        keys +
        '} @media(prefers-reduced-motion:no-preference){.' +
        name +
        '{animation:' +
        name +
        ' ' +
        seconds +
        's linear infinite}}',
    )
    el.setAttribute('class', name)
  }
  const steps = samples.map((t) => ease(design.curve, t))
  svg.querySelectorAll<SVGGElement>('[data-band]').forEach((g, i) => {
    const part = Number(g.dataset.band)
    animate(g, 'formaBand' + i, (_, n) => ribbon(design.layout, part, steps[n]))
    g.removeAttribute('data-band')
  })
  const words = document.createElementNS(svgNS, 'g')
  const { x, y, rotate, scale } = design.position
  words.setAttribute('transform', `translate(${x * 8} ${y * 10}) rotate(${rotate}) scale(${scale})`)
  words.setAttribute('fill', inks[design.layout])
  words.setAttribute('font-weight', '900')
  const text = stage.querySelector<HTMLElement>('.fo-word')!
  const multiplier = 800 / stage.getBoundingClientRect().width
  const fontSize = parseFloat(getComputedStyle(text).fontSize) * multiplier
  words.setAttribute('font-size', String(fontSize))
  const letters = animated ? sampleLetters(design) : []
  const widths = Array.from(text.children, (el) => parseFloat(getComputedStyle(el).width) * multiplier)
  let cursor = -widths.reduce((sum, w) => sum + w, 0) / 2
  Array.from(text.children).forEach((char, i) => {
    const slot = document.createElementNS(svgNS, 'g')
    slot.setAttribute('transform', 'translate(' + (cursor + widths[i] / 2) + ' 0)')
    const motion = document.createElementNS(svgNS, 'g')
    motion.style.transform = (char as HTMLElement).style.transform
    animate(motion, 'formaLetter' + i, (_, n) => letters[n][i])
    const glyph = document.createElementNS(svgNS, 'text')
    glyph.setAttribute('text-anchor', 'middle')
    glyph.setAttribute('y', String(0.36 * fontSize))
    // Never interpolate user-entered text as XML or CSS.
    glyph.textContent = char.textContent
    motion.append(glyph)
    slot.append(motion)
    words.append(slot)
    cursor += widths[i]
  })
  svg.append(words)
  if (animated) {
    const style = document.createElementNS(svgNS, 'style')
    style.textContent = css.join('\n')
    svg.append(style)
  }
  return new XMLSerializer().serializeToString(svg)
}

async function bitmap(svg: Blob) {
  const url = URL.createObjectURL(svg)
  try {
    const image = new Image()
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve()
      image.onerror = reject
      image.src = url
    })
    const canvas = document.createElement('canvas')
    canvas.width = 1600
    canvas.height = 2000
    const ctx = canvas.getContext('2d')
    if (!ctx) throw Error('Canvas unavailable')
    ctx.drawImage(image, 0, 0, 1600, 2000)
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (value) => (value ? resolve(value) : reject(new Error('Export failed'))),
        'image/png',
      ),
    )
  } finally {
    URL.revokeObjectURL(url)
  }
}
export async function exportPoster(stage: HTMLElement, design: Design, format: string) {
  const xml = posterSVG(stage, design, format === 'motion')
  const original = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' })
  const result = format === 'png' ? await bitmap(original) : original
  const anchor = document.createElement('a')
  anchor.href = URL.createObjectURL(result)
  anchor.download = 'Forma-' + (design.layout + 1) + (format === 'motion' ? '-loop.svg' : '.' + format)
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(anchor.href), 2000)
}
