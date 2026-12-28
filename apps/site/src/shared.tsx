import { useT } from './i18n'
import {
  useEffect,
  useRef,
  useState,
  createContext,
  useContext,
  lazy,
  Suspense,
  type ComponentType,
} from 'react'
import { Check, Copy, Link2 } from 'lucide-react'
import { Button } from 'luma-kit-react'
import { homepage, name, repository, version } from '../../../packages/ui/package.json'
import { asset } from './asset'
import './syntax.css'

const Highlighted = lazy<ComponentType<{ code: string; title: string }>>(() =>
  import('./Highlighted').catch(() => ({ default: ({ code }: { code: string }) => code })),
)

export const VERSION = version
const filenames = {
  ui: 'luma-kit-react-' + version + '.tgz',
  source: 'luma-ui-' + version + '.zip',
  skill: 'luma-ui-skill.zip',
  notices: 'NOTICES.txt',
}
export function download(key: keyof typeof filenames) {
  const file = filenames[key]
  return { download: file, href: asset('downloads/' + file) }
}

export const GITHUB = repository.url.replace(/^git\+|\.git$/g, '')
export const UI_INSTALL = name
export const NPM = 'https://www.npmjs.com/package/' + name
const skillsCLI = 'npx -y skills@1.12.2'
export const SKILL_INSTALL = skillsCLI + ' add ' + homepage + ' -g -a codex -y'
export const SKILL_UPDATE = skillsCLI + ' update luma-ui -g'
// Keep shell snippets independent of query parameters and arbitrary self-hosted origins.
export const MIRROR_ORIGIN = 'https://vipdev.top'
export const MIRROR_INSTALL =
  'npx -y ' + MIRROR_ORIGIN + '/luma-ui/downloads/luma-ui-skill-' + version + '.tgz'
export const Theme = createContext({ dark: false, toggle: () => {} })
export const Notice = createContext<(text: string) => void>(() => {})
export { useEnglish } from './i18n'
export const useNotice = () => useContext(Notice)

export function Brand() {
  const t = useT()
  return (
    <a className="brand" href="#/" aria-label={t('Luma UI 首页')}>
      <span className="logomark" aria-hidden="true" />
      Luma UI
    </a>
  )
}

export function CopyButton({
  code,
  label,
  compact = false,
  link = false,
  primary = false,
}: {
  code: string
  label?: string
  compact?: boolean
  link?: boolean
  primary?: boolean
}) {
  const t = useT()
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const notify = useNotice()
  useEffect(() => {
    setCopied(false)
    return () => clearTimeout(timer.current)
  }, [code])
  async function copy() {
    try {
      try {
        await navigator.clipboard.writeText(code)
      } catch {
        const area = document.createElement('textarea')
        area.value = code
        area.style.cssText = 'position:fixed;opacity:0;inset:0;pointer-events:none'
        const previous = document.activeElement
        ;(previous?.closest('dialog') || document.body).append(area)
        area.select()
        try {
          if (!document.execCommand('copy')) throw Error()
        } finally {
          area.remove()
          if (previous instanceof HTMLElement) previous.focus()
        }
      }
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 1800)
    } catch {
      notify(t('复制失败，请选中文本后手动复制'))
    }
  }
  const text = copied ? t('已复制') : (label ?? t('复制代码'))
  return (
    <Button
      variant={primary ? 'solid' : 'ghost'}
      size={primary ? 'lg' : 'sm'}
      className={primary ? 'action solid copy' : 'copy'}
      onClick={copy}
      aria-label={text}
      title={text}
    >
      {copied ? <Check size={15} /> : link ? <Link2 size={17} /> : <Copy size={15} />}
      {!compact && <span aria-live="polite">{text}</span>}
    </Button>
  )
}

export function Code({
  code,
  title = 'TSX',
  mini = false,
}: {
  code: string
  title?: string
  mini?: boolean
}) {
  const t = useT()
  return (
    <div className={'codebox' + (mini ? ' code-mini' : '')}>
      {!mini && (
        <div className="codebar">
          <span>{title}</span>
          <CopyButton code={code} />
        </div>
      )}
      <pre tabIndex={0} aria-label={title + t(' 代码')}>
        <code>
          <Suspense fallback={code}>
            <Highlighted code={code} title={title} />
          </Suspense>
        </code>
      </pre>
      {mini && <CopyButton compact code={code} label={t('复制命令')} />}
    </div>
  )
}
