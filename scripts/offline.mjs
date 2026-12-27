import { projects } from '../skills/luma-ui/scripts/projects.mjs'
import { build } from 'vite'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const site = join(root, 'apps/site')
const { version } = JSON.parse(readFileSync(join(root, 'packages/ui/package.json'), 'utf8'))
const result = await build({
  root: site,
  mode: 'offline',
  logLevel: 'warn',
  build: {
    write: false,
    copyPublicDir: false,
    modulePreload: false,
    cssCodeSplit: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})

function output(ext) {
  const found = result.output.filter((entry) => entry.fileName.endsWith(ext))
  if (found.length !== 1) throw new Error('Expected one inlined ' + ext + ' bundle.')
  return found[0].type === 'chunk' ? found[0].code : found[0].source
}
const types = {
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.tgz': 'application/gzip',
  '.zip': 'application/zip',
  '.txt': 'text/plain;charset=utf-8',
}
const files = [
  'mark.svg',
  'scenes/alpenglow.webp',
  'scenes/aurora.webp',
  'scenes/coast.webp',
  'scenes/first.webp',
  'scenes/pearl.webp',
  'scenes/moss.webp',
  'scenes/slate.webp',
  'scenes/lofoten.webp',
  'audio/first.mp3',
  'audio/tide.mp3',
  'audio/after.mp3',
  'downloads/luma-kit-react-' + version + '.tgz',
  'downloads/luma-ui-' + version + '.zip',
  'downloads/luma-ui-skill.zip',
  ...Object.keys(projects).map((id) => 'downloads/luma-' + id + '-' + version + '.zip'),
  'downloads/NOTICES.txt',
]
// Reuse uncompressed zip members by index. Reassembly preserves every byte of the download.
const resources = files.map((file) => readFileSync(join(site, 'public', file)))
function encode(data, index) {
  const fragments = []
  let pos = 0
  if (files[index].endsWith('.zip')) {
    const matches = []
    resources.slice(0, index).forEach((entry, i) => {
      if (!/\.(webp|tgz|mp3)$/.test(files[i])) return
      const offset = data.indexOf(entry)
      if (offset !== -1) matches.push({ offset, i, size: entry.length })
    })
    for (const { offset, i, size } of matches.sort((a, b) => a.offset - b.offset)) {
      if (offset < pos) continue
      fragments.push(data.subarray(pos, offset).toString('base64'), i)
      pos = offset + size
    }
  }
  fragments.push(data.subarray(pos).toString('base64'))
  return fragments
}
const payload = files.map((file, i) => [file, types[extname(file)], encode(resources[i], i)])

// A single Blob per file keeps duplicate image references small and lets the player seek offline.
function unpack(resources) {
  const urls = {}
  const binaries = []
  resources.forEach(([file, type, fragments], i) => {
    const parts = fragments.map((chunk) => {
      if (typeof chunk === 'number') return binaries[chunk]
      const raw = atob(chunk)
      const bytes = new Uint8Array(raw.length)
      for (let n = 0; n < bytes.length; n++) bytes[n] = raw.charCodeAt(n)
      return bytes
    })
    const blob = new Blob(parts, { type })
    binaries.push(blob)
    const url = URL.createObjectURL(blob)
    urls[file] = url
    if (type.startsWith('image/'))
      document.documentElement.style.setProperty('--lu-asset-' + i, 'url("' + url + '")')
  })
  return urls
}

const css = output('.css').replace(/url\(["']?\.\.\/([^"')]+)["']?\)/g, (_, path) => {
  const id = files.indexOf(path)
  if (id < 0) throw new Error('Missing standalone asset ' + path)
  return 'var(--lu-asset-' + id + ')'
})
const js = output('.js').replace(/<\/script/gi, '<\\/script')
const bootstrap = 'const __LUMA_ASSETS__=(' + unpack.toString() + ')(' + JSON.stringify(payload) + ');\n'
const html = output('.html')
  .replace('href="./mark.svg"', 'href="data:image/svg+xml;base64,' + payload[0][2][0] + '"')
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>')
  .replace(
    /<script type="module"[^>]+><\/script>/,
    () => '<script type="module">' + bootstrap + js + '</script>',
  )
if (!html.includes(bootstrap) || !html.includes('<style>')) throw new Error('Could not inline entrypoint')
mkdirSync(join(root, 'dist'), { recursive: true })
writeFileSync(join(root, 'dist/Luma-UI.html'), html)
console.log('dist/Luma-UI.html', Math.ceil(Buffer.byteLength(html) / 1024) + ' KiB')
