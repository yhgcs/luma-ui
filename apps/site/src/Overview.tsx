import { useT } from './i18n'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronRight, Sparkles } from 'lucide-react'
import { CaseStrip } from './showcase/Showcase'
import { Hero } from './Hero'
import { catalog, type ComponentName } from './catalog'
const Playground = lazy(() => import('./Playground').then((m) => ({ default: m.Playground })))

const highlights: ComponentName[] = [
  'Sky',
  'ExplodedView',
  'SignaturePad',
  'Sankey',
  'PixelCanvas',
  'Planet',
  'PageTurn',
  'CoverFlow',
  'Button',
  'Switch',
]
export function Overview() {
  const t = useT()
  const [selected, setSelected] = useState<ComponentName>(highlights[0])
  const [ready, load] = useState(false)
  const section = useRef<HTMLElement>(null)
  useEffect(() => {
    const node = section.current
    if (!node || typeof IntersectionObserver === 'undefined') {
      load(true)
      return
    }
    // Keep the full set of runnable examples off the first screen's critical path.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          load(true)
          observer.disconnect()
        }
      },
      { rootMargin: '420px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const pending = <div className="lab-skeleton" aria-hidden="true" />
  return (
    <>
      <Hero />
      <CaseStrip />
      <section className="shell explore" ref={section} onFocus={() => load(true)}>
        <div className="section-title">
          <div>
            <h2>{t('试试这些组件。')}</h2>
            <p>{t('调整属性，实时预览，复制到你的项目。')}</p>
          </div>
          <a className="text-link" href="#/components">
            {t('全部')} {catalog.length} {t('个组件')}
            <ChevronRight size={17} />
          </a>
        </div>
        <div className="categories" role="group" aria-label={t('精选组件')}>
          {highlights.map((name) => (
            <button
              type="button"
              key={name}
              onClick={() => setSelected(name)}
              aria-pressed={name === selected}
            >
              {t(catalog.find((item) => item.name === name)!.cn)}
            </button>
          ))}
        </div>
        {ready ? (
          <Suspense fallback={pending}>
            <Playground name={selected} key={selected} />
          </Suspense>
        ) : (
          pending
        )}
        <a className="text-link selected-link" href={'#/components/' + selected.toLowerCase()}>
          {t.en ? `Read the ${selected} docs` : `查看 ${selected} 文档`}
          <ChevronRight size={16} />
        </a>
      </section>
      <section className="skill-banner">
        <div className="shell">
          <div>
            <span className="skill-label">
              <Sparkles size={20} />
              Luma UI Skill
            </span>
            <h2>{t('说出你的想法。')}</h2>
            <p>{t('让 Codex 用这套组件，搭出你想要的界面。')}</p>
            <a className="action solid" href="#/skill">
              {t('探索 AI Skill')}
              <ArrowRight size={17} />
            </a>
          </div>
          <div className="skill-visual" aria-hidden="true">
            <div>
              <span className="logomark" />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
