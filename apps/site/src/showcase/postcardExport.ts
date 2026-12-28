export function linesForCard(message: string) {
  const lines: string[] = []
  let row = '',
    length = 0
  for (const c of Array.from(message)) {
    const w = /[^\x00-\x7f]/.test(c) ? 1.04 : /[MW@]/.test(c) ? 1 : 0.58
    if (length + w > 21 || c === '\n') {
      lines.push(row)
      row = ''
      length = 0
      if (c === '\n') continue
    }
    row += c
    length += w
  }
  return [...lines, row]
}

export async function downloadCard(card: SVGSVGElement) {
  const data = new XMLSerializer().serializeToString(card)
  const url = URL.createObjectURL(new Blob([data], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = 1720
    canvas.height = 1524
    const context = canvas.getContext('2d')
    if (!context) throw Error('Canvas unavailable')
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    const a = document.createElement('a')
    a.download = 'Posta.png'
    a.href = canvas.toDataURL()
    a.click()
  } finally {
    URL.revokeObjectURL(url)
  }
}
