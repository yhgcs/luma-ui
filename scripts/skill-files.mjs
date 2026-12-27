import { homedir } from 'node:os'
import {
  readFileSync,
  existsSync,
  mkdirSync,
  writeFileSync,
  lstatSync,
  mkdtempSync,
  renameSync,
  rmSync,
  readdirSync,
} from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'

export function installSkill(bundle, update = false) {
  const home = resolve(process.env.CODEX_HOME || join(homedir(), '.codex'))
  const root = join(home, 'skills')
  const dest = join(root, 'luma-ui')
  const entries = Object.entries(bundle).map(([file, data]) => {
    if (
      !file.startsWith('luma-ui/') ||
      !resolve(root, file).startsWith(dest + sep) ||
      file.split('/').some((s) => !s || s === '.' || s === '..' || s.includes(':')) ||
      file.includes('\\')
    )
      throw new Error('Unexpected archive member.')
    return [file.slice(8), data]
  })
  if (
    !entries.some(([file]) => file === 'SKILL.md') ||
    !entries.some(([file]) => file.match(/^assets\/luma-kit-react-.*\.tgz$/))
  )
    throw new Error('Incomplete Skill archive.')
  function same(folder) {
    const remaining = new Map(entries)
    function walk(dir, prefix = '') {
      for (const item of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, item.name)
        const key = prefix + item.name
        if (item.isDirectory()) {
          if (!walk(path, key + '/')) return false
        } else if (
          !item.isFile() ||
          !remaining.has(key) ||
          !readFileSync(path).equals(remaining.get(key))
        )
          return false
        else remaining.delete(key)
      }
      return true
    }
    return walk(folder) && remaining.size === 0
  }
  mkdirSync(root, { recursive: true })
  const info = lstatSync(dest, { throwIfNoEntry: false })
  if (info && !info.isDirectory()) throw new Error('目标不是普通目录，未改动。')
  if (info && same(dest)) {
    console.log('Luma UI Skill 已安装，文件一致。')
    return
  }
  if (info && !update) {
    console.error(
      '同名目录已存在，已保留原文件。确认版本后可在安装命令末尾加 --update 备份并更新。',
      dest,
    )
    process.exitCode = 1
    return
  }
  if (info) {
    const marker = join(dest, 'SKILL.md')
    if (
      !lstatSync(marker, { throwIfNoEntry: false })?.isFile() ||
      !/^---\r?\nname: luma-ui\r?\n/.test(readFileSync(marker, 'utf8'))
    )
      throw new Error('目录无法识别为 Luma UI Skill，已保留原文件。')
  }
  const stage = mkdtempSync(join(root, '.luma-stage-'))
  try {
    for (const [name, data] of entries) {
      const target = join(stage, name)
      mkdirSync(dirname(target), { recursive: true })
      writeFileSync(target, data, { flag: 'wx' })
    }
    if (!same(stage)) throw new Error('Skill 内容校验失败。')
    let backup
    if (info) {
      const store = join(home, 'skill-backups')
      mkdirSync(store, { recursive: true })
      backup = join(
        mkdtempSync(join(store, 'luma-ui-' + new Date().toISOString().replaceAll(':', '-') + '-')),
        'luma-ui',
      )
      renameSync(dest, backup)
      console.log('上一版已备份', backup)
    }
    try {
      renameSync(stage, dest)
    } catch (error) {
      if (backup && !existsSync(dest)) renameSync(backup, dest)
      throw error
    }
    console.log('已安装 Luma UI Skill', dest, '\n在 Codex 新会话里输入 $luma-ui 即可使用。')
  } finally {
    if (existsSync(stage)) rmSync(stage, { recursive: true })
  }
}
