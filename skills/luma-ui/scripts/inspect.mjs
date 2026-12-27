import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const app = resolve(process.argv[2] || '.')
const target = join(app, 'package.json')
const skill = fileURLToPath(new URL('../', import.meta.url))
const req = createRequire(target)

function inspect(name) {
  try {
    const file = req.resolve(name + '/package.json')
    const pkg = JSON.parse(readFileSync(file, 'utf8'))
    return { version: pkg.version, path: dirname(file) }
  } catch {
    return null
  }
}

function archive(dir) {
  if (!existsSync(dir)) return
  const files = readdirSync(dir).filter((f) => /^luma-kit-react-\d+\.\d+\.\d+\.tgz$/.test(f))
  const current = files.find((name) => name === 'luma-kit-react-0.2.0.tgz')
  if (current) return join(dir, current)
  if (files.length === 1) return join(dir, files[0])
}

const ui = inspect('luma-kit-react')
const result = {
  project: existsSync(target) ? target : null,
  react: inspect('react')?.version ?? null,
  reactDOM: inspect('react-dom')?.version ?? null,
  ui,
  bundledVersion: '0.2.0',
  templates:
    existsSync(join(skill, 'assets/examples/src/showcase/Shop.tsx')) ||
    existsSync(resolve(skill, '../../apps/site/src/showcase/Shop.tsx'))
      ? ['shop', 'studio', 'pulse', 'focus']
      : [],
  types: ui ? existsSync(join(ui.path, 'dist/index.d.ts')) : false,
  stylesheet: ui ? existsSync(join(ui.path, 'dist/style.css')) : false,
  archive:
    archive(join(skill, 'assets')) ?? archive(resolve(skill, '../../apps/site/public/downloads')) ?? null,
}
console.log(JSON.stringify(result, null, 2))
