import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from 'react'
import { Globe2 } from 'lucide-react'
import { translator } from './locales/messages'

const Language = createContext({ en: false, toggle: () => {} })
const preference = 'luma-language'

function initialEnglish() {
  const query = new URLSearchParams(location.search).get('lang')
  if (query === 'en' || query === 'zh') return query === 'en'
  try {
    const saved = localStorage.getItem(preference)
    if (saved === 'en' || saved === 'zh') return saved === 'en'
  } catch {
    /* Browser storage is optional. */
  }
  return /^en\b/i.test(navigator.language)
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [en, setEnglish] = useState(initialEnglish)
  useLayoutEffect(() => {
    const t = translator(en)
    document.documentElement.lang = t.locale
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        'content',
        t(
          'Luma UI 是一套可定制的开源 React 组件库。在线体验组件交互，调整参数、复制 TSX 示例，或配合 Luma UI Skill 搭建界面。',
        ),
      )
    document.querySelector('meta[property="og:locale"]')?.setAttribute('content', en ? 'en_US' : 'zh_CN')
    const url = 'https://yhgcs.github.io/luma-ui/?lang=' + (en ? 'en' : 'zh')
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url)
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', url)
    document
      .querySelector('meta[property="og:title"]')
      ?.setAttribute('content', t('Luma UI · 开源 React 组件库'))
    document
      .querySelector('meta[property="og:description"]')
      ?.setAttribute(
        'content',
        document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content ?? '',
      )
    document
      .querySelector('meta[property="og:image"]')
      ?.setAttribute('content', new URL(en ? 'preview.en.webp' : 'preview.webp', url).href)
    document
      .querySelector('meta[property="og:image:alt"]')
      ?.setAttribute(
        'content',
        en ? 'The Luma UI player, calendar and control panel' : 'Luma UI 官网中的播放器、日历和控制面板',
      )
    const sync = () => {
      const lang = new URLSearchParams(location.search).get('lang')
      if (lang === 'zh' || lang === 'en') setEnglish(lang === 'en')
    }
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [en])

  function toggle() {
    const lang = en ? 'zh' : 'en'
    const url = new URL(location.href)
    url.searchParams.set('lang', lang)
    try {
      history.replaceState(history.state, '', url)
    } catch {
      /* file: URLs can block search changes. */
    }
    try {
      localStorage.setItem(preference, lang)
    } catch {
      /* Private browsing. */
    }
    setEnglish(!en)
  }
  return <Language.Provider value={{ en, toggle }}>{children}</Language.Provider>
}

export function useEnglish() {
  return useContext(Language).en
}
export function useT() {
  return translator(useEnglish())
}

export function LanguageButton() {
  const { en, toggle } = useContext(Language)
  const label = en ? '切换到中文' : 'Switch to English'
  return (
    <button
      type="button"
      className="language-button"
      onClick={toggle}
      aria-label={en ? '中文 · 切换到中文' : 'EN · Switch to English'}
      title={label}
      lang={en ? 'zh-CN' : 'en'}
    >
      <Globe2 size={16} aria-hidden="true" />
      {en ? '中文' : 'EN'}
    </button>
  )
}
