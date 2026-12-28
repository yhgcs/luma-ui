import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  existsSync,
  rmSync,
} from 'node:fs'
import { dirname, join, posix } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { zipSync } from 'fflate'
import { projects, projectFiles, publicFiles } from '../skills/luma-ui/scripts/projects.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const out = join(root, 'apps/site/public/downloads')
const { version, homepage, bugs, repository } = JSON.parse(
  readFileSync(join(root, 'packages/ui/package.json'), 'utf8'),
)
const workspace = mkdtempSync(join(tmpdir(), 'luma-dist-'))

// Only package intentional public files. Don't follow symlinks or include local build output.
function tree(folder, files, pattern) {
  for (const entry of readdirSync(join(root, folder), { withFileTypes: true })) {
    if (
      entry.name.startsWith('.') ||
      ['dist', 'node_modules', 'downloads', 'coverage', '__pycache__'].includes(entry.name)
    )
      continue
    const file = posix.join(folder, entry.name)
    if (entry.isDirectory()) tree(file, files, pattern)
    else if (entry.isFile() && pattern.test(file)) files.push(file)
  }
}
function bytes(file) {
  return new Uint8Array(readFileSync(join(root, file)))
}
function zip(prefix, entries) {
  return zipSync(
    Object.fromEntries(
      Object.entries(entries).map(([name, value]) => {
        const data = typeof value === 'string' ? Buffer.from(value) : value
        // Stored entries let the single-file build reference the same already compressed assets.
        return [
          (prefix ? prefix + '/' : '') + name,
          /\.(mp3|webp|tgz)$/.test(name) ? [data, { level: 0 }] : data,
        ]
      }),
    ),
    // ZIP stores wall-clock fields without a time zone. Use the same local
    // fields everywhere so macOS and GitHub Actions produce identical bytes.
    { level: 6, mtime: new Date(2026, 0, 1, 12, 0, 0) },
  )
}
function save(file, content) {
  const target = join(out, file)
  if (!existsSync(target) || !readFileSync(target).equals(content)) writeFileSync(target, content)
  console.log(file, Math.round(content.byteLength / 1024) + ' KiB')
}

// Retain the license texts for the code bundled into the public website.
function notices() {
  const site = createRequire(join(root, 'apps/site/package.json'))
  const scheduler = createRequire(site.resolve('react-dom'))
  const licenses = [readFileSync(join(root, 'LICENSE'), 'utf8')]
  for (const name of ['react', 'react-dom', 'scheduler', 'lucide-react', 'prismjs', 'vite']) {
    const pkg = (name === 'scheduler' ? scheduler : site).resolve(name + '/package.json')
    const info = JSON.parse(readFileSync(pkg, 'utf8'))
    const license = name === 'vite' ? 'LICENSE.md' : 'LICENSE'
    const content = readFileSync(join(pkg, '..', license), 'utf8')
    licenses.push(
      name +
        ' ' +
        info.version +
        '\n\n' +
        content.split('\n# Licenses of bundled dependencies')[0].trim(),
    )
  }
  return Buffer.from(licenses.join('\n\n----------------------------------------\n\n') + '\n')
}
try {
  mkdirSync(out, { recursive: true })
  save('NOTICES.txt', notices())
  for (const image of ['preview.webp', 'preview.en.webp']) {
    writeFileSync(join(out, '..', image), bytes('docs/' + image))
  }
  const npmCli = process.env.npm_execpath
  const command = npmCli ? process.execPath : 'npm'
  const pack = [
    'pack',
    '--ignore-scripts',
    '--pack-destination',
    workspace,
    '--cache',
    join(workspace, 'cache'),
    '--json',
  ]
  function packFolder(cwd) {
    const [artifact] = JSON.parse(
      execFileSync(command, npmCli ? [npmCli, ...pack] : pack, {
        cwd,
        encoding: 'utf8',
      }),
    )
    return artifact
  }
  const artifact = packFolder(join(root, 'packages/ui'))
  const tgz = new Uint8Array(readFileSync(join(workspace, artifact.filename)))
  save(artifact.filename, tgz)
  const skillFiles = []
  tree('skills/luma-ui', skillFiles, /\.(md|yaml|tsx|mjs)$/)
  const skill = Object.fromEntries(
    skillFiles.map((file) => [file.slice('skills/luma-ui/'.length), bytes(file)]),
  )
  skill['assets/' + artifact.filename] = tgz
  skill.LICENSE = bytes('LICENSE')
  const siteFile = (name) => bytes('apps/site/' + name)
  for (const id of Object.keys(projects)) {
    for (const file of publicFiles(id)) skill['assets/examples/' + file] = siteFile(file)
    const project = projectFiles(id, siteFile, artifact.filename, tgz, skill.LICENSE)
    const label = 'luma-' + id + '-' + version
    save(label + '.zip', zip(label, project))
  }
  save('luma-ui-skill.zip', zip('luma-ui', skill))

  // Agent Skills discovery archives have SKILL.md at the root. The
  // manual ZIP keeps its enclosing directory for convenient extraction.
  const wellKnown = join(root, 'apps/site/public/.well-known/agent-skills')
  mkdirSync(wellKnown, { recursive: true })
  const direct = zip('', skill)
  const description = Buffer.from(skill['SKILL.md'])
    .toString('utf8')
    .match(/^description: (.+)$/m)?.[1]
  if (!description) throw new Error('Missing Skill description.')
  const discovery = {
    $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
    skills: [
      {
        name: 'luma-ui',
        description,
        type: 'archive',
        url: './luma-ui.zip',
        digest: 'sha256:' + createHash('sha256').update(direct).digest('hex'),
      },
    ],
  }
  writeFileSync(join(wellKnown, 'luma-ui.zip'), direct)
  writeFileSync(join(wellKnown, 'index.json'), JSON.stringify(discovery, null, 2) + '\n')

  // Keep npx self-contained. Installers and ZIP downloads use identical inputs.
  const cli = join(workspace, 'cli')
  mkdirSync(cli)
  const manifest = {}
  for (const [file, data] of Object.entries(skill)) {
    const target = join(cli, 'payload', file)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, data)
    manifest[file] = createHash('sha256').update(data).digest('hex')
  }
  const metadata = {
    name: 'luma-ui-skill',
    version,
    type: 'module',
    license: 'MIT',
    description: `Install the Luma UI Codex Skill with ${Object.keys(projects).length} interactive React templates.`,
    bin: { 'luma-ui-skill': 'skill-cli.mjs' },
    engines: { node: '>=18' },
    homepage: homepage + '#/skill',
    bugs,
    repository: { type: repository.type, url: repository.url },
    files: ['skill-cli.mjs', 'skill-files.mjs', 'payload', 'manifest.json'],
  }
  writeFileSync(join(cli, 'package.json'), JSON.stringify(metadata, null, 2) + '\n')
  writeFileSync(join(cli, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n')
  writeFileSync(join(cli, 'LICENSE'), skill.LICENSE)
  writeFileSync(join(cli, 'skill-cli.mjs'), bytes('scripts/skill-cli.mjs'), { mode: 0o755 })
  writeFileSync(join(cli, 'skill-files.mjs'), bytes('scripts/skill-files.mjs'))
  const installer = packFolder(cli)
  save(installer.filename, readFileSync(join(workspace, installer.filename)))

  const files = [
    '.gitattributes',
    '.github/workflows/pages.yml',
    '.gitignore',
    '.npmrc',
    '.prettierignore',
    '.prettierrc.json',
    'LICENSE',
    'package.json',
    'package-lock.json',
    'tsconfig.json',
    'packages/ui/LICENSE',
    'packages/ui/build-css.mjs',
    'packages/ui/package.json',
    'packages/ui/README.md',
    'packages/ui/USAGE.en.md',
    'packages/ui/tsconfig.json',
    'apps/site/index.html',
    'apps/site/vite.config.ts',
    'apps/site/tsconfig.json',
    'apps/site/package.json',
    'apps/site/public/mark.svg',
    ...skillFiles,
  ]
  for (const item of [
    'README.md',
    'README.en.md',
    'CONTRIBUTING.en.md',
    'CHANGELOG.en.md',
    'CONTRIBUTING.md',
    'CHANGELOG.md',
    'playwright.config.ts',
    'vitest.config.ts',
    'docs/preview.webp',
    'docs/examples.webp',
    'docs/examples.en.webp',
    'docs/preview.en.webp',
  ]) {
    if (existsSync(join(root, item))) files.push(item)
  }
  for (const where of ['apps/site/src', 'packages/ui/src', 'scripts', 'tests', 'docs']) {
    if (existsSync(join(root, where))) tree(where, files, /\.(ts|tsx|css|mjs|py|md|json)$/)
  }
  tree('docs/demos', files, /\.(gif|webp|svg)$/)
  tree('apps/site/public/scenes', files, /\.webp$/)
  tree('apps/site/public/audio', files, /\.mp3$/)
  save(
    'luma-ui-' + version + '.zip',
    zip('luma-ui-' + version, Object.fromEntries(files.map((f) => [f, bytes(f)]))),
  )

  const names = [
    artifact.filename,
    installer.filename,
    'luma-ui-skill.zip',
    'luma-ui-' + version + '.zip',
    ...Object.keys(projects).map((id) => 'luma-' + id + '-' + version + '.zip'),
    'NOTICES.txt',
  ]
  const checksums = names.sort().map(
    (file) =>
      createHash('sha256')
        .update(readFileSync(join(out, file)))
        .digest('hex') +
      '  ' +
      file,
  )
  save('SHA256SUMS', Buffer.from(checksums.join('\n') + '\n'))
} finally {
  rmSync(workspace, { recursive: true, force: true })
}
