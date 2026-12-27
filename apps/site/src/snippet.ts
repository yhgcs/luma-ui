import type { Values } from './controls'

// Each preview is an ordinary TSX module. Serialize only the typed settings at the boundary.
// No visitor input is executed or used to assemble imports.
export function snippet(raw: string, settings: Values) {
  const source = raw
    .replace(/^import type \{ Settings \} from ['"]\.\.\/controls['"];?\s*$/m, '')
    .replace(
      /export default function (\w+)\(settings: Settings<['"]\w+['"]>\) \{/,
      (_whole, fn) =>
        'export default function ' +
        fn +
        '() {\n  const settings = ' +
        JSON.stringify(settings, null, 2).replace(/\n/g, '\n  ') +
        ' as const\n',
    )
    .trim()
  return "'use client'\n\nimport 'luma-kit-react/style.css'\n" + source + '\n'
}
