import { projects, publicFiles, packageFilename, bundledVersion } from './projects.mjs'
import { existsSync, readFileSync } from 'node:fs'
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
  const match = join(dir, packageFilename)
  if (existsSync(match)) return match
}

const ui = inspect('luma-kit-react')
const result = {
  project: existsSync(target) ? target : null,
  react: inspect('react')?.version ?? null,
  reactDOM: inspect('react-dom')?.version ?? null,
  ui,
  bundledVersion,
  templates: Object.keys(projects).filter((id) =>
    [join(skill, 'assets/examples'), resolve(skill, '../../apps/site')].some((root) =>
      publicFiles(id).every((file) => existsSync(join(root, file))),
    ),
  ),
  types: ui ? existsSync(join(ui.path, 'dist/index.d.ts')) : false,
  stylesheet: ui ? existsSync(join(ui.path, 'dist/style.css')) : false,
  archive:
    archive(join(skill, 'assets')) ?? archive(resolve(skill, '../../apps/site/public/downloads')) ?? null,
}
console.log(JSON.stringify(result, null, 2))
