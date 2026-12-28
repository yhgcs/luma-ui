import { useT, LanguageButton } from './i18n'
import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Box,
  CodeXml,
  Download,
  FileText,
  Github,
  Menu,
  Moon,
  Package,
  Search,
  Sparkles,
  Sun,
  X,
  CornerDownLeft,
} from 'lucide-react'
import { Dialog } from 'luma-kit-react'
import { Brand, Theme, VERSION, download, GITHUB, NPM, UI_INSTALL } from './shared'
import { cases, caseURL } from './showcase/cases'
import { catalog, matches } from './catalog'

const nav = [
  ['概览', '#/'],
  ['组件', '#/components'],
  ['页面案例', '#/examples'],
  ['文档', '#/docs'],
  ['AI Skill', '#/skill'],
]
export function Header({ route }: { route: string }) {
  const t = useT()
  const [search, setSearch] = useState(false)
  const [source, setSource] = useState(false)
  const [menu, setMenu] = useState(false)
  const { dark, toggle } = useContext(Theme)
  const root = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    function hotkey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (!root.current?.inert && (!document.querySelector('dialog[open]') || search)) {
          setSearch(!search)
          setMenu(false)
        }
      }
      if (e.key === 'Escape') setMenu(false)
    }
    function scroll() {
      root.current?.classList.toggle('pinned', window.scrollY > 12)
    }
    function close(e: Event) {
      if (!root.current?.contains(e.target as Node)) setMenu(false)
    }
    window.addEventListener('keydown', hotkey)
    window.addEventListener('scroll', scroll, { passive: true })
    document.addEventListener('pointerdown', close)
    scroll()
    return () => {
      window.removeEventListener('keydown', hotkey)
      window.removeEventListener('scroll', scroll)
      document.removeEventListener('pointerdown', close)
    }
  }, [search])
  useEffect(() => {
    setMenu(false)
    setSearch(false)
    setSource(false)
  }, [route])
  return (
    <>
      <header ref={root} className={'site-header' + (menu ? ' mobile-open' : '')}>
        <div className="shell head-inner">
          <Brand />
          <nav className="nav" aria-label={t('主导航')} id="nav">
            {nav.map(([label, href]) => (
              <a
                key={href}
                href={href}
                aria-current={route.split('/')[0] === href.slice(2) ? 'page' : undefined}
                onClick={() => setMenu(false)}
              >
                {t(label)}
              </a>
            ))}
          </nav>
          <div className="tools">
            <button
              type="button"
              className="global-search"
              aria-label={t('搜索组件 ⌘ K')}
              aria-keyshortcuts="Meta+K Control+K"
              onClick={() => {
                setSearch(true)
                setMenu(false)
              }}
            >
              <Search size={16} />
              <span>{t('搜索组件')}</span>
              <kbd>⌘ K</kbd>
            </button>
            <LanguageButton />
            <button
              type="button"
              onClick={toggle}
              className="icon-btn"
              aria-label={dark ? t('切换到浅色模式') : t('切换到深色模式')}
              title={dark ? t('浅色模式') : t('深色模式')}
            >
              {dark ? <Sun size={20} /> : <Moon size={19} />}
            </button>
            <span className="head-divider" />
            <button
              type="button"
              onClick={() => {
                setSource(true)
                setMenu(false)
              }}
              className="icon-btn"
              aria-label={t('获取源码')}
              title={t('获取源码')}
            >
              <CodeXml size={21} />
            </button>
            <button
              type="button"
              className="icon-btn menu-btn"
              aria-label={menu ? t('收起导航') : t('展开导航')}
              aria-controls="nav"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
      </header>
      {search && <SearchDialog close={() => setSearch(false)} />}
      <Dialog
        open={source}
        closeLabel={t('关闭')}
        onOpenChange={setSource}
        title={t('获取 Luma UI')}
        description={'v' + VERSION + t(' · MIT 许可证')}
      >
        <div className="download-list">
          <a href={GITHUB} target="_blank" rel="noopener noreferrer">
            <Github size={20} />
            <div>
              <strong>{t('在 GitHub 查看')}</strong>
              <small>{t('yhgcs/luma-ui · 源码、版本和反馈')}</small>
            </div>
            <ArrowUpRight size={17} />
          </a>
          <a href={NPM} target="_blank" rel="noopener noreferrer">
            <Package size={20} />
            <div>
              <strong>{t('在 npm 查看')}</strong>
              <small>
                {UI_INSTALL} · v{VERSION}
              </small>
            </div>
            <ArrowUpRight size={17} />
          </a>
          <a {...download('source')}>
            <CodeXml size={20} />
            <div>
              <strong>{t('完整源码')}</strong>
              <small>{t('组件库、官网、Skill 和测试')}</small>
            </div>
            <Download size={17} />
          </a>
          <a {...download('ui')}>
            <Box size={20} />
            <div>
              <strong>{t('React 组件包')}</strong>
              <small>{t('包含类型声明和 CSS')}</small>
            </div>
            <Download size={17} />
          </a>
          <a {...download('skill')}>
            <Sparkles size={20} />
            <div>
              <strong>Luma UI Skill</strong>
              <small>{t('Codex 使用指南与组件参考')}</small>
            </div>
            <Download size={17} />
          </a>
        </div>
      </Dialog>
    </>
  )
}

function SearchDialog({ close }: { close: () => void }) {
  const t = useT()
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const options = [
    ...catalog
      .filter((item) => matches(item, query))
      .map((item) => ({
        label: t.en ? item.name : item.name + ' ' + item.cn,
        href: item.url,
        icon: Box,
        group: t(item.group),
      })),
    ...[
      { label: t('页面案例'), href: '#/examples', icon: Box, group: t('案例') },
      ...cases.map((c) => ({
        label: c.brand + ' · ' + t(c.name),
        href: caseURL(c),
        icon: c.icon,
        group: t('案例'),
      })),
      { label: t('文档 · 快速开始'), href: '#/docs', icon: FileText, group: t('指南') },
      { label: 'AI Skill', href: '#/skill', icon: Sparkles, group: t('指南') },
    ].filter((row) => row.label.toLowerCase().includes(query.trim().toLowerCase())),
  ]
  useEffect(() => {
    input.current?.focus()
  }, [])
  useEffect(() => {
    list.current?.children[cursor]?.scrollIntoView({ block: 'nearest' })
  }, [cursor])
  function visit(i: number) {
    if (options[i]) {
      close()
      location.hash = options[i].href
    }
  }
  return (
    <Dialog
      open
      closeLabel={t('关闭')}
      onOpenChange={close}
      title={t('搜索组件和指南')}
      className="search-modal"
    >
      <div className="search-line">
        <Search size={21} />
        <input
          ref={input}
          placeholder={t('搜索组件、案例或文档…')}
          aria-label={t('搜索关键词')}
          autoComplete="off"
          role="combobox"
          aria-controls="results"
          aria-expanded="true"
          aria-autocomplete="list"
          aria-activedescendant={options.length ? 'result-' + cursor : undefined}
          value={query}
          onChange={(e) => {
            setCursor(0)
            setQuery(e.target.value)
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || !options.length) return
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              setCursor((cursor + (e.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length)
            }
            if (e.key === 'Enter') {
              e.preventDefault()
              visit(cursor)
            }
          }}
        />
        <button type="button" onClick={close} aria-label={t('Esc 关闭搜索')}>
          <kbd>Esc</kbd>
        </button>
      </div>
      <div id="results" aria-label={t('搜索结果')} role="listbox" className="search-results" ref={list}>
        {options.map(({ label, href, icon: Icon, group }, i) => (
          <div
            key={href}
            role="option"
            id={'result-' + i}
            aria-selected={i === cursor}
            onMouseMove={() => setCursor(i)}
            onClick={() => visit(i)}
          >
            <Icon size={18} />
            <span>{label}</span>
            <small>{group}</small>
          </div>
        ))}
      </div>
      {!options.length && (
        <p className="empty" role="status">
          {t('没有匹配结果，试试“按钮”或“Button”。')}
        </p>
      )}
      <div className="search-tips">
        <ArrowUp size={13} />
        <ArrowDown size={13} />
        {t('选择')}
        <CornerDownLeft size={13} />
        {t('打开')}
      </div>
    </Dialog>
  )
}

export function Footer() {
  const t = useT()
  return (
    <footer className="site-footer">
      <div className="shell">
        <Brand />
        <span>
          v{VERSION} ·{' '}
          <a {...download('notices')} title={t('下载开源许可与第三方声明')}>
            MIT License
          </a>
        </span>
        <a href={GITHUB} target="_blank" rel="noopener noreferrer">
          <Github size={15} /> GitHub
          <ArrowUpRight size={14} />
        </a>
      </div>
    </footer>
  )
}
