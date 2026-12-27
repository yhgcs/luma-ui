import { useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  ChevronRight,
  Search,
  X,
  SlidersHorizontal,
} from 'lucide-react'
import { Avatar, Badge, Button, Input, Select } from 'luma-kit-react'
import { cases, caseURL } from './showcase/cases'
import { api } from './api'
import { sceneImage } from './asset'
import { groups, catalog, matches, additions, filters, type Entry } from './catalog'
import { Example } from './Example'
import { Playground } from './Playground'

function GalleryExample({ item }: { item: Entry }) {
  if (item.name === 'Avatar')
    return (
      <div className="avatar-set">
        <Avatar size="lg" name="First Light" src={sceneImage('first')} />
        <Avatar size="lg" name="Blue Tide" src={sceneImage('coast')} />
        <Avatar size="lg" name="After Hours" src={sceneImage('aurora')} />
        <Example name="Avatar" />
      </div>
    )
  if (item.name === 'Badge')
    return (
      <div className="badge-set">
        <Example name="Badge" />
        <Badge tone="accent" dot>
          进行中
        </Badge>
        <Badge tone="warning" dot>
          待审核
        </Badge>
      </div>
    )
  return <Example name={item.name} />
}

export function Library({
  query,
  onGroupChange,
}: {
  query: string
  onGroupChange: (path: string) => void
}) {
  const filter = new URLSearchParams(query).get('group')
  const sections = ['全部', '新增', ...groups] as const
  const category = sections.find((section) => filters[section] === filter) ?? '全部'
  function select(section: keyof typeof filters) {
    const id = filters[section]
    onGroupChange('#/components' + (id ? '?group=' + id : ''))
  }
  const [text, search] = useState<string>(() => history.state?.luma?.text ?? '')
  function remember(link: HTMLAnchorElement) {
    const item = link.hash
    const top = link.getBoundingClientRect().top
    history.replaceState({ ...history.state, luma: { text, item, top } }, '')
  }
  const filtered = catalog.filter(
    (item) =>
      (category === '全部' ||
        (category === '新增' ? additions.has(item.name) : item.group === category)) &&
      matches(item, text),
  )
  return (
    <div className="shell library">
      <div className="page-intro">
        <h1>组件</h1>
        <p>直接操作预览，点开组件查看参数和代码。</p>
      </div>
      <div className="filters">
        <div className="categories" role="group" aria-label="组件分类">
          {sections.map((group) => (
            <button
              type="button"
              key={group}
              aria-pressed={group === category}
              className={group === '新增' ? 'new-filter' : undefined}
              onClick={() => select(group)}
            >
              {group}
            </button>
          ))}
        </div>
        <Input
          aria-label="筛选组件"
          type="search"
          className="library-search"
          placeholder="输入名称筛选"
          leading={<Search size={17} />}
          value={text}
          onChange={(e) => search(e.target.value)}
          trailing={
            text && (
              <button type="button" onClick={() => search('')} aria-label="清空">
                <X size={16} />
              </button>
            )
          }
        />
      </div>
      <p className="count" aria-live="polite">
        {filtered.length} 个组件
      </p>
      <div className="component-grid">
        {filtered.map((item) => (
          <article key={item.name} className="component">
            <div className={'sample-area sample-' + item.name}>
              <GalleryExample item={item} />
            </div>
            <a href={item.url} onClick={(e) => remember(e.currentTarget)}>
              <h2>
                {item.name} <span>{item.cn}</span>
              </h2>
              <ArrowUpRight size={18} />
            </a>
          </article>
        ))}
      </div>
      {!filtered.length && (
        <div className="no-result">
          <Search size={32} />
          <h2>没找到匹配的组件</h2>
          <p>可以试试英文组件名，或清除当前筛选。</p>
          <Button
            pill
            variant="solid"
            onClick={() => {
              search('')
              select('全部')
            }}
          >
            显示全部组件
          </Button>
        </div>
      )}
    </div>
  )
}

export function Detail({ item, query }: { item: Entry; query: string }) {
  const { name, cn, url, group, description } = item
  const { rows, tip } = api[name]
  const related = cases.filter((c) => c.components.some((part) => part === name))
  const position = catalog.indexOf(item)
  const prev = catalog[position - 1],
    next = catalog[position + 1]
  const side = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const list = side.current
    const active = list?.querySelector<HTMLElement>('[aria-current]')
    if (!list || !active || !list.clientHeight) return
    const offset = active.offsetTop - list.scrollTop
    if (offset < 10 || offset + active.offsetHeight > list.clientHeight - 10)
      list.scrollTop = active.offsetTop - list.clientHeight / 2
  }, [item])
  return (
    <div className="shell detail-layout">
      <aside className="component-nav" ref={side}>
        <a className="back" href="#/components">
          <ArrowLeft size={16} />
          全部组件
        </a>
        <nav aria-label="组件索引">
          {groups.map((category) => (
            <div key={category}>
              <h2>{category}</h2>
              {catalog
                .filter((c) => c.group === category)
                .map((c) => (
                  <a href={c.url} key={c.id} aria-current={url === c.url ? 'page' : undefined}>
                    {c.name}
                    <span>{c.cn}</span>
                  </a>
                ))}
            </div>
          ))}
        </nav>
      </aside>
      <div className="detail">
        <div className="crumb">
          <a href="#/components">组件</a>
          <ChevronRight size={14} />
          {group}
          <Select
            className="jump"
            size="sm"
            aria-label="切换组件"
            value={url}
            onChange={(e) => (location.hash = e.target.value)}
            options={catalog.map((c) => ({ value: c.url, label: c.name + ' ' + c.cn }))}
          />
        </div>
        <h1>
          {name} <span>{cn}</span>
        </h1>
        <p className="detail-description">{description}</p>
        <Playground name={name} query={query} key={name + '?' + query} />
        <div className="tip">
          <SlidersHorizontal size={17} />
          <p>{tip}</p>
        </div>
        {related.length > 0 && (
          <nav className="app-refs" aria-label="页面中的用法">
            <span>在页面中体验</span>
            {related.map((c) => (
              <a href={caseURL(c)} key={c.id}>
                <c.icon size={16} />
                {c.name}
                <ArrowUpRight size={14} />
              </a>
            ))}
          </nav>
        )}
        <section className="api">
          <h2>属性说明</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>属性</th>
                  <th>类型</th>
                  <th>说明</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([prop, type, desc]) => (
                  <tr key={prop}>
                    <th scope="row">
                      <code>{prop}</code>
                    </th>
                    <td>
                      <code>{type}</code>
                    </td>
                    <td>{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <div className="detail-next">
          {prev && (
            <a href={prev.url}>
              <ArrowLeft size={17} />
              {prev.name}
            </a>
          )}
          <a href={next?.url ?? '#/docs'}>
            {next?.name ?? '快速开始'}
            <ArrowRight size={17} />
          </a>
        </div>
      </div>
    </div>
  )
}
