import { readFileSync, writeFileSync } from 'node:fs'

const source = readFileSync('src/style.css', 'utf8')
const result = source.replace(/@import ['"]\.\/([a-z-]+\.css)['"];/g, (_, file) =>
  readFileSync('src/' + file, 'utf8'),
)
writeFileSync('dist/style.css', result)
