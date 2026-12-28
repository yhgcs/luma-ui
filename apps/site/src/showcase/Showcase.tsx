import { Terrain } from './Terrain'
import { plates } from './plates'
import { Glass } from './Glass'
import { useT, LanguageButton } from '../i18n'
import { useState, lazy, Suspense, useEffect } from 'react'
import { ActivityRings, ActionMenu, Sheet, Spinner, Select, Planet, Starfield } from 'luma-kit-react'
import {
  FileInput,
  CopyMinus,
  FileOutput,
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
import { Lamp } from './Lamp'
import { Panorama } from './Panorama'
import { OrbitArt } from './OrbitArt'
import { PosterArt } from './PosterArt'
import { designs } from './poster'
import './showcase.css'

function Cover({ id }: { id: CaseStudy['id'] }) {
  const t = useT()
  switch (id) {
    case 'astra':
      return (
        <>
          <Starfield count={310} paused />
          <div className="cs-world">
            <Planet disabled size={920} label="Vesper" defaultValue={18} />
          </div>
        </>
      )
    case 'fizz':
      return <Glass still />
    case 'folio':
      return (
        <div className="cs-plate">
          <span>FL. 01 &nbsp; / &nbsp; Nocturne</span>
          <img alt="" src={plates[0].src} />
          <i>Folio</i>
        </div>
      )
    case 'relay':
      return (
        <div className="cs-network">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <path d="M68 16C68 40 24 18 24 50S72 60 72 85" />
          </svg>
          <i>
            <FileInput />
          </i>
          <i>
            <CopyMinus />
          </i>
          <i>
            <FileOutput />
          </i>
        </div>
      )
    case 'ridge':
      return (
        <div className="cs-contours">
          <Terrain />
          <svg aria-hidden="true" viewBox="0 0 100 69" fill="none">
            <path
              d="M14 53L26 41L39 43L32 29L47 27L55 12L62 26L75 31L84 46"
              stroke="#fcf9ed"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M14 53L26 41L39 43L32 29L47 27L55 12L62 26L75 31L84 46"
              stroke="#d44312"
              strokeWidth="1.45"
              strokeLinejoin="round"
            />
            <circle cx="55" cy="12" r="2.4" fill="#d44312" stroke="white" />
          </svg>
        </div>
      )
    case 'halo':
      return <Lamp light={{ tone: [29, 98], level: 87, aim: [43, 46] }} />
    case 'alto':
      return <Panorama />
    case 'forma':
      return (
        <div className="cs-posters">
          {[2, 1, 0].map((i) => (
            <div key={i}>
              <PosterArt design={designs[i]} progress={0.08} mini />
              <b>{designs[i].title}</b>
            </div>
          ))}
        </div>
      )
    case 'orbit':
      return <OrbitArt />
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
            label={t('运动进度')}
            size={384}
            thickness={19}
            rings={[
              { label: t('消耗'), color: '#6040ed', endColor: '#a586ff', value: 82 },
              { label: t('训练'), color: '#ff5d47', endColor: '#ff989a', value: 67 },
              { label: t('步行'), color: '#00a281', endColor: '#40d5ac', value: 91 },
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
  const t = useT()
  const Icon = item.icon
  return (
    <a className={'cs-tile cs-' + item.id} href={caseURL(item)}>
      <div className="cs-visual" aria-hidden="true">
        <Cover id={item.id} />
      </div>
      <div className="cs-label">
        <span>
          <Icon size={18} />
          {t(item.name)}
        </span>
        <h2>{item.brand}</h2>
        {item.id === 'astra' && <p>{t(item.description)}</p>}
      </div>
      <span className="cs-cta">
        {t('进入体验')}
        <ArrowUpRight size={17} />
      </span>
    </a>
  )
}

export function Showcase() {
  const t = useT()
  return (
    <div className="shell cs-page">
      <div className="page-intro">
        <h1>{t('页面案例')}</h1>
        <p>{t('试用十三个不同风格的交互应用，查看源码，或下载独立的 React 项目。')}</p>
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
  const t = useT()
  return (
    <section className="shell cs-strip">
      <div className="section-title">
        <div>
          <h2>{t('从组件，到完整体验。')}</h2>
          <p>{t('挑一个页面，试试这些组件如何搭配。')}</p>
        </div>
        <a className="text-link" href="#/examples">
          {t('全部案例')}
          <ChevronRight size={17} />
        </a>
      </div>
      <div className="cs-grid">
        {cases.slice(0, 5).map((item) => (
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
  const t = useT()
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
          if (current) load(t('请下载完整源码查看此文件。'))
        })
    return () => {
      current = false
    }
  }, [file, t])
  return (
    <div className="cs-source">
      <p>{t(item.description)}</p>
      <h3>{t('页面组件')}</h3>
      <div className="cs-parts">
        {item.components.map((name) => {
          const entry = catalog.find((entry) => entry.name === name)!
          return (
            <a key={name} href={entry.url} title={t(entry.cn)}>
              {name}
              <ArrowUpRight size={14} />
            </a>
          )
        })}
      </div>
      <h3>{t('源文件')}</h3>
      <Select aria-label={t('选择源文件')} value={file} onChange={(e) => set(e.target.value)}>
        {item.files.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </Select>
      <p>
        {t('文件位于')} <code>apps/site/src/showcase</code>
        {t('，独立项目中已包含运行所需的入口和素材。')}
      </p>
      {content ? <Code title={file} code={content} /> : <Spinner label={t('载入源码')} />}
    </div>
  )
}
const apps = {
  astra: lazy(() => import('./Astra')),
  fizz: lazy(() => import('./Fizz')),
  folio: lazy(() => import('./Folio')),
  relay: lazy(() => import('./Relay')),
  ridge: lazy(() => import('./Ridge')),
  halo: lazy(() => import('./Halo')),
  alto: lazy(() => import('./Alto')),
  forma: lazy(() => import('./Forma')),
  orbit: lazy(() => import('./Orbit')),
  shop: lazy(() => import('./Shop')),
  studio: lazy(() => import('./Studio')),
  pulse: lazy(() => import('./Pulse')),
  focus: lazy(() => import('./Focus')),
}
export function CaseView({ item }: { item: CaseStudy }) {
  const t = useT()
  const [source, open] = useState(false)
  const View = apps[item.id]
  const filename = 'luma-' + item.id + '-' + VERSION + '.zip'
  return (
    <div data-luma-theme={item.theme} className={'cs-view cs-view-' + item.id}>
      <nav aria-label={t('案例导航')} className="cs-bar">
        <a href="#/examples" aria-label={t('返回页面案例')}>
          <ArrowLeft size={16} />
          <span>{t('页面案例')}</span>
        </a>
        <ActionMenu
          label={t(item.name) + t(' · 切换案例')}
          trigger={
            <>
              <Layers size={15} />
              {t(item.name)}
              <ChevronDown size={14} />
            </>
          }
          align="start"
          items={cases.map((c) => ({
            value: caseURL(c),
            label: c.brand + ' · ' + t(c.name),
            disabled: c.id === item.id,
            icon: <c.icon size={16} />,
          }))}
          onSelect={(url) => {
            location.hash = url
          }}
        />
        <div className="cs-tools">
          <LanguageButton />
          <button type="button" aria-label={t('查看源码')} onClick={() => open(true)}>
            <CodeXml size={17} />
            <span>{t('查看源码')}</span>
          </button>
        </div>
      </nav>
      <Sheet
        closeLabel={t('关闭面板')}
        width={678}
        open={source}
        onOpenChange={open}
        title={item.brand + ' · ' + t(item.name)}
        footer={
          <div className="cs-downloads">
            <a className="action solid" download={filename} href={asset('downloads/' + filename)}>
              <Download size={17} />
              {t('下载独立项目')}
            </a>
            <a className="text-link" {...download('source')}>
              {t('完整站点源码')}
            </a>
          </div>
        }
      >
        <Source item={item} />
      </Sheet>
      <Suspense
        fallback={
          <div className="cs-loading">
            <Spinner label={t('载入案例')} />
          </div>
        }
      >
        <View />
      </Suspense>
    </div>
  )
}
