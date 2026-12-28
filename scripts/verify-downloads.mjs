import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { unzipSync } from 'fflate'
import { projects, publicFiles, bundledVersion } from '../skills/luma-ui/scripts/projects.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const { version } = JSON.parse(readFileSync(join(root, 'packages/ui/package.json'), 'utf8'))
const downloads = join(root, 'apps/site/public/downloads')
const name = 'luma-kit-react-' + version + '.tgz'
const tgz = readFileSync(join(downloads, name))
const work = realpathSync(mkdtempSync(join(tmpdir(), 'luma-bundle-test-')))
const skill = join(work, 'skills/luma-ui')
const installer = join(root, 'scripts/install-skill.mjs')
const create = join(skill, 'scripts/create-example.mjs')

// Compare the bytes a visitor receives with the real installed Skill and template output.
function archive(prefix, filename = prefix) {
  const zip = unzipSync(readFileSync(join(downloads, filename + '.zip')))
  const entries = new Map()
  for (const [path, data] of Object.entries(zip)) {
    assert.ok(path.startsWith(prefix + '/') && !path.includes('\\') && !path.includes('..'), path)
    const file = path.slice(prefix.length + 1)
    assert.ok(
      file &&
        !file.startsWith('/') &&
        !file.split('/').some((s) => ['node_modules', 'dist', '.git', '.env'].includes(s)),
      file,
    )
    entries.set(file, Buffer.from(data))
  }
  return entries
}
function equal(entries, key, bytes) {
  assert.ok(entries.get(key)?.equals(bytes), 'Missing or different content at ' + key)
}
function compareFiles(entries, dir, prefix = '') {
  const files = []
  for (const entry of readdirSync(join(dir, prefix), { withFileTypes: true })) {
    const file = prefix + entry.name
    if (entry.isDirectory()) files.push(...compareFiles(entries, dir, file + '/'))
    else {
      assert.ok(entry.isFile(), file)
      equal(entries, file, readFileSync(join(dir, file)))
      files.push(file)
    }
  }
  return files
}
function compareAll(entries, dir) {
  assert.deepEqual(compareFiles(entries, dir).sort(), Array.from(entries.keys()).sort())
}
function run(script, args = [], ok = true) {
  const result = spawnSync(process.execPath, [script, ...args], {
    cwd: work,
    encoding: 'utf8',
    env: { ...process.env, CODEX_HOME: work },
  })
  assert.equal(result.status, ok ? 0 : 1, result.stderr || result.stdout)
}
function runCLI(args, ok = true) {
  const cli = join(downloads, 'luma-ui-skill-' + version + '.tgz')
  const npm = process.env.npm_execpath
  const result = spawnSync(
    npm ? process.execPath : 'npm',
    [
      ...(npm ? [npm] : []),
      'exec',
      '--offline',
      '--cache',
      join(work, 'cache'),
      '--yes',
      '--',
      'file:' + cli,
      ...args,
    ],
    { cwd: work, encoding: 'utf8', env: { ...process.env, CODEX_HOME: join(work, 'cli') } },
  )
  assert.equal(result.status, ok ? 0 : 1, result.stderr || result.stdout)
  return result.stdout.trim()
}
try {
  assert.equal(version, bundledVersion)
  const sums = readFileSync(join(downloads, 'SHA256SUMS'), 'utf8').trim().split('\n')
  assert.equal(sums.length, Object.keys(projects).length + 5)
  for (const line of sums) {
    const [digest, file] = line.split('  ')
    assert.match(file, /^[\w.-]+$/)
    assert.equal(
      createHash('sha256')
        .update(readFileSync(join(downloads, file)))
        .digest('hex'),
      digest,
      file,
    )
  }
  const source = archive('luma-ui-' + version)
  for (const suffix of ['', '.en']) {
    const file = 'preview' + suffix + '.webp'
    equal(source, 'docs/' + file, readFileSync(join(downloads, '..', file)))
    assert.ok(source.has('docs/examples' + suffix + '.webp'))
  }
  for (const [file, data] of source) {
    assert.equal(resolve(root, file), join(root, file))
    assert.ok(data.equals(readFileSync(join(root, file))), file)
  }
  for (const file of [
    'package-lock.json',
    'docs/demos/luma.svg',
    'apps/site/src/locales/en.json',
    'apps/site/src/i18n.tsx',
    'scripts/record-demos.mjs',
    'scripts/deploy.py',
    'scripts/mirror.py',
    'tests/test_deploy.py',
    'tests/v05-data.test.ts',
    'tests/v05.test.tsx',
    'tests/browser/v05.spec.ts',
    'tests/browser/v05-cases.spec.ts',
    'skills/luma-ui/references/DaylightPanel.tsx',
    'tests/v04-data.test.ts',
    'tests/v04.test.tsx',
    'tests/browser/v04.spec.ts',
    'tests/browser/v04-cases.spec.ts',
    'skills/luma-ui/references/PlanetPanel.tsx',
    'packages/ui/USAGE.en.md',
    'skills/luma-ui/references/guide.en.md',
    'packages/ui/build-css.mjs',
    'scripts/verify-downloads.mjs',
    'scripts/skill-cli.mjs',
    'scripts/skill-files.mjs',
    '.github/workflows/pages.yml',
    'skills/luma-ui/SKILL.md',
    'apps/site/src/showcase/Showcase.tsx',
    'apps/site/src/showcase/CaseCover.tsx',
    'tests/gallery.test.tsx',
  ])
    assert.ok(source.has(file), file)
  for (const lang of ['zh', 'en']) {
    const suffix = lang === 'en' ? '.en.md' : '.md'
    for (const name of [
      'README',
      'CHANGELOG',
      'CONTRIBUTING',
      'docs/DEVELOPMENT',
      'docs/ASSETS',
      'skills/luma-ui/references/pages',
      'skills/luma-ui/references/components',
      'skills/luma-ui/references/motion',
    ])
      assert.ok(source.has(name + suffix), name + suffix)
    const readme = source.get('README' + suffix).toString()
    assert.ok(readme.includes('releases/tag/v' + version), 'Missing current release link')
    assert.ok(readme.includes('luma-ui-skill-' + version + '.tgz'), 'Missing current installer')
    const galleries = [
      'weather',
      'objects',
      'post',
      'pixels',
      'analytics',
      'cosmos',
      'delight',
      'reading',
      'workflow',
      'explore',
      'components',
      'controls',
      'journey',
      'planning',
      'motion',
    ]
    for (const id of [...galleries, ...Object.keys(projects)]) {
      const prefix = 'docs/demos/' + id + '-' + lang
      for (const extension of ['.gif', '.webp']) {
        const file = prefix + extension
        assert.ok(readme.includes(file) && source.has(file), file)
      }
      const data = source.get(prefix + '.gif')
      assert.equal(data.subarray(0, 6).toString(), 'GIF89a')
      assert.ok(data.includes('NETSCAPE2.0'), prefix + ' must loop')
      assert.ok(
        data.includes(Buffer.from([0x21, 0xf9, 0x04]), data.length / 3),
        prefix + ' must contain multiple frames',
      )
      const poster = source.get(prefix + '.webp')
      assert.equal(poster.toString('ascii', 8, 12), 'WEBP', prefix + ' must have a WebP alternative')
      const route = galleries.includes(id) ? 'components' : 'examples/' + id
      assert.ok(readme.includes('?lang=' + lang + '#/' + route), route)
    }
  }
  const skillFiles = archive('luma-ui', 'luma-ui-skill')
  const discoveryDir = join(downloads, '../.well-known/agent-skills')
  const index = JSON.parse(readFileSync(join(discoveryDir, 'index.json'), 'utf8'))
  assert.equal(index.$schema, 'https://schemas.agentskills.io/discovery/0.2.0/schema.json')
  assert.equal(index.skills.length, 1)
  const [item] = index.skills
  assert.equal(item.name, 'luma-ui')
  assert.ok(
    skillFiles
      .get('SKILL.md')
      .toString()
      .includes('description: ' + item.description),
  )
  assert.equal(item.type, 'archive')
  assert.equal(item.url, './luma-ui.zip')
  const archiveBytes = readFileSync(join(discoveryDir, item.url))
  assert.equal(item.digest, 'sha256:' + createHash('sha256').update(archiveBytes).digest('hex'))
  const unpacked = unzipSync(archiveBytes)
  assert.deepEqual(Object.keys(unpacked).sort(), Array.from(skillFiles.keys()).sort())
  for (const [name, data] of Object.entries(unpacked)) equal(skillFiles, name, data)
  equal(skillFiles, 'assets/' + name, tgz)
  for (const [file, data] of skillFiles) {
    if (file === 'LICENSE') equal(source, 'LICENSE', data)
    else if (!file.startsWith('assets/')) equal(source, 'skills/luma-ui/' + file, data)
  }
  const fromCLI = join(work, 'cli/skills/luma-ui')
  assert.equal(runCLI(['--version']), version)
  runCLI(['--typo'], false)
  assert.ok(!existsSync(fromCLI))
  runCLI([])
  compareAll(skillFiles, fromCLI)
  runCLI([])
  writeFileSync(join(fromCLI, 'saved.txt'), 'local changes')
  runCLI([], false)
  runCLI(['--update'])
  compareAll(skillFiles, fromCLI)
  const cliBackups = join(work, 'cli/skill-backups')
  const versions = readdirSync(cliBackups)
  assert.equal(versions.length, 1)
  assert.equal(readFileSync(join(cliBackups, versions[0], 'luma-ui/saved.txt'), 'utf8'), 'local changes')
  run(installer)
  run(installer)
  compareAll(skillFiles, skill)
  const backupDir = join(work, 'skill-backups')
  assert.ok(!existsSync(backupDir))
  const marker = join(skill, 'SKILL.md')
  const original = readFileSync(marker)
  writeFileSync(marker, '# Unrelated directory')
  run(installer, ['--update'], false)
  assert.equal(readFileSync(marker, 'utf8'), '# Unrelated directory')
  writeFileSync(marker, original)
  writeFileSync(join(skill, 'saved.txt'), 'local changes')
  run(installer, [], false)
  assert.equal(readFileSync(join(skill, 'saved.txt'), 'utf8'), 'local changes')
  run(installer, ['--update'])
  compareAll(skillFiles, skill)
  const backups = readdirSync(backupDir)
  assert.equal(backups.length, 1)
  compareAll(
    new Map([...skillFiles, ['saved.txt', Buffer.from('local changes')]]),
    join(backupDir, backups[0], 'luma-ui'),
  )
  const scan = spawnSync(process.execPath, [join(skill, 'scripts/inspect.mjs'), work], {
    cwd: work,
    encoding: 'utf8',
  })
  assert.equal(scan.status, 0, scan.stderr)
  const report = JSON.parse(scan.stdout)
  assert.deepEqual(report.templates, Object.keys(projects))
  assert.equal(report.bundledVersion, version)
  assert.equal(report.archive, join(skill, 'assets', name))
  run(create, ['unknown', 'unused'], false)
  assert.ok(!existsSync(join(work, 'unused')))
  for (const id of Object.keys(projects)) {
    const examples = archive('luma-' + id + '-' + version)
    const directory = join(work, id)
    run(create, [id, id])
    run(create, [id, id], false)
    compareAll(examples, directory)
    equal(examples, 'vendor/' + name, tgz)
    const { dependencies } = JSON.parse(examples.get('package.json').toString())
    assert.equal(dependencies['luma-kit-react'], 'file:vendor/' + name)
    assert.match(dependencies.react, /^\d+\.\d+\.\d+$/)
    assert.equal(dependencies.react, dependencies['react-dom'])
    for (const file of publicFiles(id)) {
      equal(skillFiles, 'assets/examples/' + file, examples.get(file))
      equal(source, 'apps/site/' + file, examples.get(file))
    }
  }
  console.log(
    'Verified',
    source.size,
    'source files, checksums, component archive, npx and ZIP install/backup and',
    Object.keys(projects).length,
    'standalone projects.',
  )
} finally {
  rmSync(work, { recursive: true, force: true })
}
