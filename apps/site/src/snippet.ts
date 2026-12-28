import { translator } from './locales/messages'
import type { Values } from './controls'

// Each preview is an ordinary TSX module. Serialize only the typed settings at the boundary.
// No visitor input is executed or used to assemble imports.
export function snippet(raw: string, settings: Values, en = false) {
  const t = translator(en)
  // Resolve the site's static labels before inserting any user-edited settings.
  const source = raw
    .replace(/^import \{\s*useT\s*\} from ['"]\.\.\/i18n['"];?\r?\n/m, '')
    .replace(/^\s*const t = useT\(\);?\r?\n/m, '\n')
    .replace(/\bt\('([^']*)'\)/g, (_, message) => JSON.stringify(t(message)))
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
