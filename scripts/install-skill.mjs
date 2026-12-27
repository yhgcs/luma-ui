import { readFileSync } from 'node:fs'
import { unzipSync } from 'fflate'
import { installSkill } from './skill-files.mjs'

const archive = new URL('../apps/site/public/downloads/luma-ui-skill.zip', import.meta.url)
installSkill(unzipSync(readFileSync(archive)), process.argv.includes('--update'))
