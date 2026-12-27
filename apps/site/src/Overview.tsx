import { useState } from 'react'
import { ArrowRight, ChevronRight, Sparkles } from 'lucide-react'
import { CaseStrip } from './showcase/Showcase'
import { Hero } from './Hero'
import { catalog, type ComponentName } from './catalog'
import { Playground } from './Playground'

const highlights: ComponentName[] = [
  'TiltCard',
  'Button',
  'CardStack',
  'ImageCompare',
  'ActivityRings',
  'Switch',
  'Dial',
  'Sheet',
]
export function Overview() {
  const [selected, setSelected] = useState<ComponentName>('TiltCard')
  return (
    <>
      <Hero />
      <CaseStrip />
      <section className="shell explore">
        <div className="section-title">
          <div>
            <h2>试试这些组件。</h2>
            <p>调整属性，实时预览，复制到你的项目。</p>
          </div>
          <a className="text-link" href="#/components">
            全部 {catalog.length} 个组件
            <ChevronRight size={17} />
          </a>
        </div>
        <div className="categories" role="group" aria-label="精选组件">
          {highlights.map((name) => (
            <button
              type="button"
              key={name}
              onClick={() => setSelected(name)}
              aria-pressed={name === selected}
            >
              {catalog.find((item) => item.name === name)?.cn}
            </button>
          ))}
        </div>
        <Playground name={selected} key={selected} />
        <a className="text-link selected-link" href={'#/components/' + selected.toLowerCase()}>
          查看 {selected} 文档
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
            <h2>说出你的想法。</h2>
            <p>让 Codex 用这套组件，搭出你想要的界面。</p>
            <a className="action solid" href="#/skill">
              探索 AI Skill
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
