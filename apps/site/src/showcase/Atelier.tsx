import { useState } from 'react'
import { MaterialPicker, MorphPanel, Slider, Dialog, Button } from 'luma-kit-react'
import { ArrowUpRight, Bookmark, Check, Layers3, RotateCcw, Trash2, Watch } from 'lucide-react'
import { useEnglish, useNotice } from '../shared'
import { Timepiece } from './Timepiece'
import { builds, code, price, partNames, finishes, standard, type Build } from './caliber'
import { useSaved } from './storage'
import './atelier.css'

export default function Atelier() {
  const en = useEnglish(),
    lang = Number(en),
    notice = useNotice()
  const [build, set] = useState(standard)
  const [spread, open] = useState(0)
  const [live, tick] = useState(false)
  const [saved, store] = useSaved<Build[]>('atelier', [], builds)
  const [mode, dialog] = useState<'saved' | 'spec' | null>(null)
  const id = code(build),
    has = saved.some((item) => code(item) === id)
  const part = en ? ['Case', 'Dial', 'Strap'] : ['表壳', '表盘', '表带']
  const label = en ? 'Separate watch layers' : '拆解腕表'
  const money = (item: Build) => '$' + price(item).toLocaleString('en-US')
  const selected = (item: Build) =>
    partNames.map((key, i) => finishes[i][item[key]].name[lang]).join('  /  ')
  const title = en ? 'My collection' : '我的收藏'
  const save = en ? 'Save design' : '收藏方案'
  function collect() {
    if (!has && saved.length < 12) {
      store([build, ...saved])
      notice(en ? 'Added to collection' : '已加入收藏')
    }
  }
  function reset() {
    set(standard)
    open(0)
    tick(false)
  }
  return (
    <div className="at-app">
      <header>
        <h1>
          <Watch size={22} /> Atelier
        </h1>
        <span>01 &nbsp; / &nbsp; {en ? 'SIGNATURE SERIES' : '经典系列'}</span>
        <button onClick={() => dialog('saved')}>
          <Bookmark size={15} />
          {title} <b>{saved.length}</b>
        </button>
      </header>
      <div className="at-wrap">
        <div className="at-stage" data-open={spread > 5}>
          <div className="at-mark" aria-hidden="true">
            A
          </div>
          <div
            className="at-display"
            style={{
              transform: 'rotate(' + (-19 + spread * 0.26) + 'deg) scale(' + (1 - 0.002 * spread) + ')',
            }}
          >
            <Timepiece live={live} build={build} value={spread} change={open} label={label} />
          </div>
          <div className="at-mode">
            <button aria-pressed={live} onClick={() => tick(!live)}>
              <i />
              {en ? 'Live time' : '实时走时'}
            </button>
          </div>
          <div className="at-controls">
            <button onClick={() => open(spread > 50 ? 0 : 100)}>
              <Layers3 size={16} />
              {spread > 50 ? (en ? 'Assemble' : '组合') : en ? 'Explode' : '拆解'}
            </button>
            <Slider aria-label={en ? 'Layer depth' : '分层深度'} value={spread} onValueChange={open} />
            <span>{spread}%</span>
          </div>
        </div>
        <section className="at-build">
          <div className="at-lead">
            <span>{en ? 'MADE TO ORDER' : '私人定制'}　/　38 MM</span>
            <button aria-label={en ? 'Reset design' : '还原方案'} onClick={reset}>
              <RotateCcw size={16} />
            </button>
          </div>
          <h2>
            Élan <em>38</em>
          </h2>
          <div className="at-caption">
            {en ? 'Automatic movement' : '自动机械机芯'} <span>•</span>{' '}
            {en ? 'Sapphire crystal' : '蓝宝石玻璃'}
          </div>
          <div className="at-parts">
            {partNames.map((key, i) => (
              <div key={key} className="at-part">
                <div>
                  <span>{part[i]}</span>
                  <strong>{finishes[i][build[key]].name[lang]}</strong>
                </div>
                <MaterialPicker
                  label={part[i]}
                  value={String(build[key])}
                  items={finishes[i].map((f, j) => ({
                    label: f.name[lang],
                    color: f.color,
                    value: String(j),
                    finish: i === 0 ? 'metal' : i === 1 ? 'pearl' : 'woven',
                  }))}
                  onValueChange={(n) => set({ ...build, [key]: Number(n) })}
                />
              </div>
            ))}
          </div>
          <MorphPanel summary={en ? 'Price details' : '价格明细'} className="at-breakdown">
            {[
              [en ? 'Movement' : '基础机芯', 1240],
              ...partNames.map((k, i) => [finishes[i][build[k]].name[lang], finishes[i][build[k]].cost]),
            ].map(([name, cost]) => (
              <div className="at-line" key={name}>
                <span>{name}</span>
                <span>${cost}</span>
              </div>
            ))}
          </MorphPanel>
          <div className="at-pay">
            <strong>{money(build)}</strong>
            <button className="at-gold" onClick={() => dialog('spec')}>
              {en ? 'Review design' : '查看方案'} <ArrowUpRight size={18} />
            </button>
          </div>
        </section>
      </div>
      <Dialog
        open={!!mode}
        onOpenChange={(v) => {
          if (!v) dialog(null)
        }}
        title={mode === 'saved' ? title : 'Élan 38'}
        closeLabel={en ? 'Close' : '关闭'}
        className="at-dialog"
      >
        {mode === 'saved' ? (
          <div className="at-list">
            {!saved.length && (
              <p>{en ? 'Review your design to add it here.' : '在「查看方案」里收藏你的第一只腕表。'}</p>
            )}
            {saved.map((item) => (
              <div key={code(item)}>
                <button
                  onClick={() => {
                    set(item)
                    open(0)
                    dialog(null)
                  }}
                >
                  <span>
                    <Timepiece build={item} />
                  </span>
                  <div>
                    <b>
                      {code(item)} · {money(item)}
                    </b>
                    <small>{selected(item)}</small>
                  </div>
                </button>
                <Button
                  variant="ghost"
                  aria-label={(en ? 'Remove ' : '移除 ') + code(item)}
                  onClick={() => store(saved.filter((s) => code(s) !== code(item)))}
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="at-spec">
            <div className="at-review">
              <Timepiece build={build} />
            </div>
            <p>{selected(build)}</p>
            <p>
              {id}　·　{money(build)}
            </p>
            <small>
              {en
                ? 'Concept pricing in USD. Saved locally, no order is placed.'
                : '概念款与美元标价仅作展示。方案保存在本机，不会下单。'}
            </small>
            <Button
              onClick={() => {
                if (!has) collect()
                dialog('saved')
              }}
            >
              {has ? <Check size={16} /> : <Bookmark size={16} />}
              {has ? title : saved.length >= 12 ? (en ? 'Manage 12 designs' : '管理 12 个方案') : save}
            </Button>
          </div>
        )}
      </Dialog>
    </div>
  )
}
