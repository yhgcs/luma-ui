export const operations = ['trim', 'unique', 'sort', 'upper', 'lower', 'number', 'reverse'] as const
export type Process = (typeof operations)[number]
export type Kind = Process | 'input' | 'output'
export const names: Record<Kind, [string, string]> = {
  input: ['原始文本', 'Source'],
  trim: ['修剪空白', 'Trim'],
  unique: ['移除重复', 'Unique'],
  sort: ['升序排列', 'Sort'],
  upper: ['转为大写', 'Uppercase'],
  lower: ['转为小写', 'Lowercase'],
  number: ['添加序号', 'Number'],
  reverse: ['反转顺序', 'Reverse'],
  output: ['导出结果', 'Result'],
}
export const hints: Record<Kind, [string, string]> = {
  input: ['每行一条记录，仅在当前页面处理。', 'One record per line. Text stays on this page.'],
  trim: ['去掉每行两端的空格和空行。', 'Trim each line and discard blank records.'],
  unique: ['相同的行只保留第一次出现的那一条。', 'Keep only the first occurrence of each exact match.'],
  sort: ['将每行按字母和数字顺序排列。', 'Arrange lines alphabetically, with natural number sorting.'],
  upper: ['将每条记录中的字母转为大写。', 'Convert all letters to uppercase.'],
  lower: ['将每条记录中的字母转为小写。', 'Convert all letters to lowercase.'],
  number: ['在每条记录前添加从 1 开始的编号。', 'Add sequential line numbers starting at one.'],
  reverse: ['从最后一行开始倒序排列。', 'Flip the order of the rows, last to first.'],
  output: ['检查最终文本并导出为纯文本文件。', 'Check the final text and download a plain text file.'],
}
export const preset: Process[] = ['trim', 'unique', 'sort']
export const sample =
  '  Vernal   \nLuna\n  Polaris\nSolstice  \n\n   Atlas \nLuna  \nVernal\nOrion\n  Helix  \nAtlas'
export function validSteps(v: unknown): v is Process[] {
  return (
    Array.isArray(v) &&
    v.length <= 5 &&
    v.every((i) => operations.includes(i)) &&
    new Set(v).size === v.length
  )
}
const collator = new Intl.Collator('en', { numeric: true })
export function transform(lines: string[], op: Process) {
  switch (op) {
    case 'trim':
      return lines.map((s) => s.trim()).filter(Boolean)
    case 'unique':
      return [...new Set(lines)]
    case 'sort':
      return [...lines].sort(collator.compare)
    case 'upper':
      return lines.map((s) => s.toUpperCase())
    case 'lower':
      return lines.map((s) => s.toLowerCase())
    case 'number':
      return lines.map((s, i) => String(i + 1).padStart(2, '0') + '. ' + s)
    case 'reverse':
      return [...lines].reverse()
  }
}
export function runPipeline(input: string, steps: Process[]) {
  const rows = input ? input.split(/\r\n?|\n/) : []
  const history: { kind: Kind; rows: string[] }[] = [{ kind: 'input', rows }]
  const result = steps.reduce((lines, kind) => {
    const next = transform(lines, kind)
    history.push({ kind, rows: next })
    return next
  }, rows)
  return [...history, { kind: 'output' as const, rows: result }]
}
export function arrange(i: number, n: number, small: boolean) {
  if (n === 2) return { x: i ? 94 : 6, y: 50 }
  if (!small && n === 5)
    return [
      { x: 2, y: 51 },
      { x: 26, y: 17 },
      { x: 50, y: 81 },
      { x: 74, y: 17 },
      { x: 98, y: 51 },
    ][i]
  if (!small && n === 3) return { x: 5 + i * 45, y: i === 1 ? 24 : 72 }
  const cols = small ? 2 : n === 4 ? 2 : n > 6 ? 4 : 3
  const r = Math.floor(i / cols),
    rows = Math.ceil(n / cols),
    col = i % cols
  return {
    x: 4 + ((r % 2 ? cols - col - 1 : col) * 92) / (cols - 1),
    y: 5 + (90 * r) / Math.max(rows - 1, 1),
  }
}
