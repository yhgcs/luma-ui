import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { projectFiles, projects, packageFilename } from './projects.mjs'

const [id, target, ...extra] = process.argv.slice(2)
if (!Object.hasOwn(projects, id) || !target || extra.length) {
  console.error('node create-example.mjs <' + Object.keys(projects).join('|') + '> <new-directory>')
  process.exit(1)
}
const dest = resolve(target)
if (existsSync(dest)) throw new Error('目标路径已存在，原文件未改动。请选择一个新目录。')
const skill = fileURLToPath(new URL('../', import.meta.url))
const assets = join(skill, 'assets')
const installed = existsSync(join(assets, 'examples'))
const workspace = resolve(skill, '../..')
const site = installed ? join(assets, 'examples') : join(workspace, 'apps/site')
const pkg = installed ? assets : join(site, 'public/downloads')
const filename = packageFilename
if (!existsSync(join(pkg, filename)))
  throw new Error('找不到版本匹配的组件包。请在源码根目录运行 npm run bundle，或重新解压官网 Skill 包。')
const files = projectFiles(
  id,
  (file) => readFileSync(join(site, file)),
  filename,
  readFileSync(join(pkg, filename)),
  readFileSync(join(installed ? skill : workspace, 'LICENSE')),
)
// Require an entirely new directory, including when the CLI is run concurrently.
mkdirSync(dirname(dest), { recursive: true })
mkdirSync(dest)
for (const [file, content] of Object.entries(files)) {
  const to = join(dest, file)
  mkdirSync(dirname(to), { recursive: true })
  writeFileSync(to, content, { flag: 'wx' })
}
console.log('已创建', projects[id].title, dest)
console.log('在该目录执行 npm install 和 npm run dev 即可预览。')
