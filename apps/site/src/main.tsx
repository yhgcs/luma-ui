import './base.css'
import 'luma-kit-react/style.css'
import { StrictMode, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Toast } from 'luma-kit-react'
import { Footer, Header } from './Chrome'
import { Overview } from './Overview'
import { Detail, Library } from './Library'
import { Docs, SkillPage } from './Guide'
import { Notice, Theme } from './shared'
import { catalog } from './catalog'
import { Showcase, CaseView } from './showcase/Showcase'
import { cases, caseURL } from './showcase/cases'
import './hero.css'
import './library.css'
import './guide.css'

function path() {
  return location.hash.replace(/^#\/?/, '')
}
// An asynchronous action in one example must not send feedback into a different application.
function PageNotices({ children, theme }: { children: ReactNode; theme?: 'light' | 'dark' }) {
  const [notice, notify] = useState({ text: '', count: 0 })
  return (
    <Notice.Provider value={(text) => notify((n) => ({ text, count: n.count + 1 }))}>
      {children}
      {notice.text && (
        <div data-luma-theme={theme}>
          <Toast
            key={notice.count}
            open
            onOpenChange={() => notify((n) => ({ ...n, text: '' }))}
            duration={2100}
          >
            {notice.text}
          </Toast>
        </div>
      )}
    </Notice.Provider>
  )
}

function App() {
  const [hash, setRoute] = useState(path)
  const [segment, query = ''] = hash.split('?')
  const route = segment.replace(/\/$/, '')
  const previousRoute = useRef(hash)
  const [dark, setDark] = useState(document.documentElement.dataset.lumaTheme === 'dark')
  const example = cases.find((c) => caseURL(c) === '#/' + route)
  const entry = catalog.find((item) => 'components/' + item.id === route)
  useEffect(() => {
    function update() {
      setRoute(path())
    }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  useLayoutEffect(() => {
    const theme = dark ? 'dark' : 'light'
    document.documentElement.dataset.lumaTheme = theme
    const surface = example?.theme ?? theme
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', surface === 'dark' ? '#101114' : '#ffffff')
    try {
      localStorage.setItem('luma-theme', theme)
    } catch {
      /* Theme still works in private browsing. */
    }
  }, [dark, example])
  useLayoutEffect(() => {
    const title =
      example?.name ??
      entry?.name ??
      (
        { components: '组件', examples: '页面案例', docs: '快速开始', skill: 'AI Skill' } as Record<
          string,
          string
        >
      )[route]
    document.title = title ? title + ' · Luma UI' : 'Luma UI · 开源 React 组件库'
    if (route === 'components' && previousRoute.current.split('?')[0] === route) {
      previousRoute.current = hash
      return
    }
    if (previousRoute.current !== hash) {
      const saved = route === 'components' ? history.state?.luma : null
      const returning =
        saved &&
        Array.from(document.querySelectorAll<HTMLAnchorElement>('.component > a')).find(
          (link) => link.hash === saved.item,
        )
      const top = returning ? window.scrollY + returning.getBoundingClientRect().top - saved.top : 0
      window.scrollTo({ top, behavior: 'instant' })
      const target = returning ?? document.querySelector('main')
      target?.focus({ preventScroll: true })
      if (returning) returning.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      previousRoute.current = hash
    }
  }, [hash, route, entry, example])
  return (
    <Theme.Provider value={{ dark, toggle: () => setDark((d) => !d) }}>
      <PageNotices key={example?.id} theme={example?.theme}>
        <button
          type="button"
          className="skip-link"
          onClick={() => document.querySelector('main')?.focus()}
        >
          跳到主要内容
        </button>
        {!example && <Header route={route} />}
        <main tabIndex={-1}>
          {example ? (
            <CaseView key={example.id} item={example} />
          ) : route === 'examples' ? (
            <Showcase />
          ) : entry ? (
            <Detail item={entry} query={query} />
          ) : route === 'components' ? (
            <Library
              query={query}
              onGroupChange={(url) => {
                history.replaceState({ ...history.state, luma: null }, '', url)
                setRoute(path())
              }}
            />
          ) : route === 'docs' ? (
            <Docs />
          ) : route === 'skill' ? (
            <SkillPage />
          ) : !route ? (
            <Overview />
          ) : (
            <div className="no-result">
              <h1>页面未找到</h1>
              <p>可以返回组件目录继续浏览。</p>
              <a className="action solid" href="#/components">
                浏览组件
              </a>
            </div>
          )}
        </main>
        {!example && <Footer />}
      </PageNotices>
    </Theme.Provider>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
