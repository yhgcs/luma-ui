import { useState, lazy, Suspense, useEffect } from 'react'
import { ActivityRings, ActionMenu, Sheet, Spinner, Select } from 'luma-kit-react'
import {
  ArrowUpRight,
  ArrowLeft,
  ChevronDown,
  ChevronsLeftRight,
  CodeXml,
  Download,
  ChevronRight,
  Layers,
  Footprints,
} from 'lucide-react'
import { catalog } from '../catalog'
import { asset, sceneImage } from '../asset'
import { Code, VERSION, download } from '../shared'
import { cases, caseURL, type CaseStudy } from './cases'
import './showcase.css'

function Cover({ id }: { id: CaseStudy['id'] }) {
  switch (id) {
    case 'shop':
      return (
        <div className="cs-product">
          <img alt="" src={sceneImage('pearl')} draggable={false} />
        </div>
      )
    case 'studio':
      return (
        <div className="cs-landscape">
          <img alt="" src={sceneImage('lofoten')} />
          <img alt="" src={sceneImage('lofoten')} />
          <span>
            <ChevronsLeftRight size={24} />
          </span>
        </div>
      )
    case 'pulse':
      return (
        <div className="cs-watch">
          <ActivityRings
            label="运动进度"
            size={384}
            thickness={19}
            rings={[
              { label: '消耗', color: '#6040ed', endColor: '#a586ff', value: 82 },
              { label: '训练', color: '#ff5d47', endColor: '#ff989a', value: 67 },
              { label: '步行', color: '#00a281', endColor: '#40d5ac', value: 91 },
            ]}
          >
            <Footprints strokeWidth={1.8} />
          </ActivityRings>
        </div>
      )
    case 'focus':
      return (
        <div className="cs-sleeve">
          <div className="cs-disc">
            <img alt="" src={sceneImage('first')} />
          </div>
          <div className="cs-album">
            <img src={sceneImage('first')} alt="" />
            <strong>First Light</strong>
            <small>STILL　01</small>
          </div>
        </div>
      )
  }
}

function CaseCard({ item }: { item: CaseStudy }) {
  const Icon = item.icon
  return (
    <a className={'cs-tile cs-' + item.id} href={caseURL(item)}>
      <div className="cs-visual" aria-hidden="true">
        <Cover id={item.id} />
      </div>
      <div className="cs-label">
        <span>
          <Icon size={18} />
          {item.name}
        </span>
        <h2>{item.brand}</h2>
      </div>
      <span className="cs-cta">
        进入体验
        <ArrowUpRight size={17} />
      </span>
    </a>
  )
}

export function Showcase() {
  return (
    <div className="shell cs-page">
      <div className="page-intro">
        <h1>页面案例</h1>
        <p>亲手试用这四个应用，打开「查看源码」就能看到它们用到的组件。</p>
      </div>
      <div className="cs-grid">
        {cases.map((item) => (
          <CaseCard item={item} key={item.id} />
        ))}
      </div>
    </div>
  )
}
export function CaseStrip() {
  return (
    <section className="shell cs-strip">
      <div className="section-title">
        <div>
          <h2>从组件，到完整体验。</h2>
          <p>挑一个页面，试试这些组件如何搭配。</p>
        </div>
        <a className="text-link" href="#/examples">
          全部案例
          <ChevronRight size={17} />
        </a>
      </div>
      <div className="cs-grid">
        {cases.map((item) => (
          <CaseCard item={item} key={item.id} />
        ))}
      </div>
    </section>
  )
}

const files = import.meta.glob<string>(
  ['./*.tsx', './*.ts', './*.css', '!./Showcase.tsx', '!./showcase.css', '!./cases.ts'],
  { query: '?raw', import: 'default' },
)
function Source({ item }: { item: CaseStudy }) {
  const [file, set] = useState<string>(item.files[0])
  const [content, load] = useState('')
  useEffect(() => {
    let current = true
    load('')
    const read = files['./' + file]
    if (read)
      void read()
        .then((code) => {
          if (current) load(code)
        })
        .catch(() => {
          if (current) load('请下载完整源码查看此文件。')
        })
    return () => {
      current = false
    }
  }, [file])
  return (
    <div className="cs-source">
      <p>{item.description}</p>
      <h3>页面组件</h3>
      <div className="cs-parts">
        {item.components.map((name) => {
          const entry = catalog.find((entry) => entry.name === name)!
          return (
            <a key={name} href={entry.url} title={entry.cn}>
              {name}
              <ArrowUpRight size={14} />
            </a>
          )
        })}
      </div>
      <h3>源文件</h3>
      <Select aria-label="选择源文件" value={file} onChange={(e) => set(e.target.value)}>
        {item.files.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </Select>
      <p>
        文件位于 <code>apps/site/src/showcase</code>，独立项目中已包含运行所需的入口和素材。
      </p>
      {content ? <Code title={file} code={content} /> : <Spinner label="载入源码" />}
    </div>
  )
}
const apps = {
  shop: lazy(() => import('./Shop')),
  studio: lazy(() => import('./Studio')),
  pulse: lazy(() => import('./Pulse')),
  focus: lazy(() => import('./Focus')),
}
export function CaseView({ item }: { item: CaseStudy }) {
  const [source, open] = useState(false)
  const View = apps[item.id]
  const filename = 'luma-' + item.id + '-' + VERSION + '.zip'
  return (
    <div data-luma-theme={item.theme} className={'cs-view cs-view-' + item.id}>
      <nav aria-label="案例导航" className="cs-bar">
        <a href="#/examples" aria-label="返回页面案例">
          <ArrowLeft size={16} />
          <span>页面案例</span>
        </a>
        <ActionMenu
          label={item.name + ' · 切换案例'}
          trigger={
            <>
              <Layers size={15} />
              {item.name}
              <ChevronDown size={14} />
            </>
          }
          align="start"
          items={cases.map((c) => ({
            value: caseURL(c),
            label: c.brand + ' · ' + c.name,
            disabled: c.id === item.id,
            icon: <c.icon size={16} />,
          }))}
          onSelect={(url) => {
            location.hash = url
          }}
        />
        <button type="button" aria-label="查看源码" onClick={() => open(true)}>
          <CodeXml size={17} />
          <span>查看源码</span>
        </button>
      </nav>
      <Sheet
        width={678}
        open={source}
        onOpenChange={open}
        title={item.brand + ' · ' + item.name}
        footer={
          <div className="cs-downloads">
            <a className="action solid" download={filename} href={asset('downloads/' + filename)}>
              <Download size={17} />
              下载独立项目
            </a>
            <a className="text-link" {...download('source')}>
              完整站点源码
            </a>
          </div>
        }
      >
        <Source item={item} />
      </Sheet>
      <Suspense
        fallback={
          <div className="cs-loading">
            <Spinner label="载入案例" />
          </div>
        }
      >
        <View />
      </Suspense>
    </div>
  )
}
