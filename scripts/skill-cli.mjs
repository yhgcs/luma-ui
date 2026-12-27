#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { installSkill } from './skill-files.mjs'

const read = (path) => readFileSync(new URL('./' + path, import.meta.url))
const { version } = JSON.parse(read('package.json'))
const args = process.argv.slice(2)
if (args.length > 1 || (args.length && !['-h', '--help', '--version', '--update'].includes(args[0]))) {
  console.error('用法  luma-ui-skill [--update | --version | --help]')
  process.exitCode = 1
} else if (args[0] === '--version') {
  console.log(version)
} else if (args[0] === '--help' || args[0] === '-h') {
  console.log(
    'Luma UI Skill v' +
      version +
      '\n默认安装到 $CODEX_HOME/skills/luma-ui 或 ~/.codex/skills/luma-ui。' +
      '\n--update  备份可识别的旧版本后再更新。不会合并本地修改。' +
      '\n--version 仅显示版本号。',
  )
} else {
  const manifest = JSON.parse(read('manifest.json'))
  const entries = Object.create(null)
  for (const [file, digest] of Object.entries(manifest)) {
    if (!/^[\w.-]+(?:\/[\w.-]+)*$/.test(file) || file.split('/').some((s) => s === '.' || s === '..'))
      throw new Error('Unexpected Skill path.')
    const data = read('payload/' + file)
    if (createHash('sha256').update(data).digest('hex') !== digest)
      throw new Error('Skill checksum mismatch at ' + file)
    entries['luma-ui/' + file] = data
  }
  installSkill(entries, args[0] === '--update')
}
