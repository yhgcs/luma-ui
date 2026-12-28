import { useState } from 'react'
import {
  Bookmark,
  BookOpen,
  ScanSearch,
  PenLine,
  CircleDot,
  LibraryBig,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react'
import { PageTurn, Filmstrip, Magnifier, Hotspots, Button, Dialog, Textarea } from 'luma-kit-react'
import { useEnglish, useNotice } from '../shared'
import { useSaved } from './storage'
import { plates, notesOK, type Annotation } from './plates'
import './folio.css'

export default function Folio() {
  const en = useEnglish(),
    l = Number(en),
    notify = useNotice()
  const [entries, record] = useSaved<Annotation[]>('folio', [], notesOK)
  const [savedOnly, filter] = useState(false)
  const [id, select] = useState(plates[0].id)
  const [mode, switchTo] = useState(0)
  const [draft, write] = useState<string | null>(null)
  const marked = plates.filter((p) => entries.some((e) => e.id === p.id && e.marked))
  const list = savedOnly ? marked : plates
  const study = list.find((p) => p.id === id) ?? list[0]
  const index = list.indexOf(study)
  const entry = entries.find((e) => e.id === study?.id)
  const amount = marked.length
  const number = String(plates.indexOf(study) + 1).padStart(2, '0')
  const title = en ? 'Wing studies' : '蝶翼图谱'
  const change = (n: number) => {
    if (list[n]) select(list[n].id)
  }
  function patch(obj: Partial<Annotation>) {
    record(
      [
        ...entries.filter((e) => e.id !== study.id),
        { id: study.id, text: '', marked: false, ...entry, ...obj },
      ].filter((e) => e.marked || e.text),
    )
  }
  const action = entry?.text ? (en ? 'Edit note' : '编辑批注') : en ? 'Write a note' : '写批注'
  const bookmarks = (en ? 'Saved' : '收藏') + ' · ' + amount
  const contents = en ? 'All plates' : '全部图版'
  const buttons = [
    { Icon: BookOpen, text: en ? 'Read' : '翻阅' },
    { Icon: ScanSearch, text: en ? 'Magnify' : '放大' },
    { Icon: CircleDot, text: en ? 'Details' : '标注' },
  ]
  const points = [
    { id: 'edge', x: 21, y: 29, label: en ? 'Forewing' : '前翅', detail: study?.detail[l] },
    {
      id: 'beads',
      x: 79,
      y: 40,
      label: en ? 'Ivory beads' : '浅色珠点',
      detail: en
        ? 'Two broken bands follow the curve of the outer edge.'
        : '沿着外缘的弧线排列着两道断续的点。',
    },
    {
      id: 'hatch',
      x: 35,
      y: 73,
      label: en ? 'Hindwing' : '后翅',
      detail: en
        ? 'A scalloped edge echoes the row of small rings.'
        : '扇贝状的弧线与内侧的一排圆环互相呼应。',
    },
  ]
  return (
    <div className="fl-app">
      <header>
        <h1>
          <LibraryBig size={25} strokeWidth={1.4} />
          Folio
        </h1>
        <span>{title}</span>
        <button
          type="button"
          aria-pressed={savedOnly}
          onClick={() => {
            if (!savedOnly && !marked.includes(study)) select(marked[0]?.id ?? id)
            filter(!savedOnly)
          }}
        >
          {savedOnly ? <BookOpen size={16} /> : <Bookmark size={16} />}
          {savedOnly ? contents : bookmarks}
        </button>
      </header>
      {!study ? (
        <section className="fl-empty">
          <Bookmark size={32} />
          <h2>{en ? 'Your collection is empty' : '还没有收藏图版'}</h2>
          <button onClick={() => filter(false)}>
            {contents} <ArrowRight size={18} />
          </button>
        </section>
      ) : (
        <div className="fl-reader">
          <div className="fl-spread">
            <section className="fl-board">
              <div className="fl-rule">
                <span>
                  FOLIO &nbsp; / &nbsp; {en ? 'PLATE' : '图版'} {number}
                </span>
                <em>I — VI</em>
              </div>
              <PageTurn
                label={title}
                controls={false}
                index={index}
                onIndexChange={change}
                items={list.map((p) => {
                  const alt = p.title[l]
                  const img = <img src={p.src} alt={alt} draggable={false} />
                  return {
                    id: p.id,
                    label: alt,
                    content:
                      mode === 1 ? (
                        <Magnifier
                          active
                          label={en ? 'Inspect wings' : '观察蝶翼'}
                          onActiveChange={() => switchTo(0)}
                          size={172}
                          zoom={2.45}
                          src={p.src}
                          alt={alt}
                        />
                      ) : mode === 2 ? (
                        <Hotspots label={en ? 'Wing details' : '蝶翼细节'} points={points}>
                          {img}
                        </Hotspots>
                      ) : (
                        img
                      ),
                  }
                })}
              />
              <div className="fl-mode" role="group" aria-label={en ? 'Viewing tools' : '查看方式'}>
                {buttons.map(({ Icon, text }, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => switchTo(mode === i ? 0 : i)}
                    aria-pressed={mode === i}
                  >
                    <Icon size={16} />
                    {text}
                  </button>
                ))}
              </div>
            </section>
            <section className="fl-description">
              <button
                className="fl-bookmark"
                type="button"
                aria-pressed={!!entry?.marked}
                aria-label={
                  entry?.marked
                    ? en
                      ? 'Remove bookmark'
                      : '取消收藏'
                    : en
                      ? 'Bookmark plate'
                      : '收藏图版'
                }
                onClick={() => {
                  if (savedOnly) select((list[index + 1] ?? list[index - 1])?.id ?? id)
                  patch({ marked: !entry?.marked })
                }}
              >
                <Bookmark size={22} strokeWidth={1.5} fill={entry?.marked ? 'currentColor' : 'none'} />
              </button>
              <article key={id}>
                <small>
                  {en ? 'CHROMATIC STUDY' : '色彩研究'} &nbsp; / &nbsp; {number}
                </small>
                <h2 aria-live="polite">{study.title[l]}</h2>
                <span className="fl-caption">
                  {en ? 'Plate ' + number : study.title[1]} &nbsp;·&nbsp; {study.tone[l]}
                </span>
                <div className="fl-colors" aria-hidden="true">
                  {study.palette.map((c) => (
                    <i style={{ background: c }} key={c} />
                  ))}
                </div>
                <p>{study.detail[l]}</p>
              </article>
              <button type="button" className="fl-note" onClick={() => write(entry?.text ?? '')}>
                <PenLine size={16} />
                {action}
              </button>
              {entry?.text && <p className="fl-memo">{entry.text}</p>}
              <footer>
                <button
                  type="button"
                  aria-label={en ? 'Previous plate' : '上一图版'}
                  disabled={index < 1}
                  onClick={() => change(index - 1)}
                >
                  <ArrowLeft size={19} />
                </button>
                <span>
                  {index + 1} &nbsp;/&nbsp; {list.length}
                </span>
                <button
                  type="button"
                  aria-label={en ? 'Next plate' : '下一图版'}
                  disabled={index === list.length - 1}
                  onClick={() => change(index + 1)}
                >
                  <ArrowRight size={19} />
                </button>
              </footer>
            </section>
          </div>
          <Filmstrip
            size={65}
            label={en ? 'Plates' : '图版目录'}
            index={index}
            onIndexChange={change}
            items={list.map((p) => ({
              id: p.id,
              label: p.title[l],
              content: <img alt="" src={p.src} draggable={false} />,
            }))}
          />
        </div>
      )}
      <Dialog
        open={draft !== null}
        title={action + ' · ' + (study?.title[l] ?? '')}
        closeLabel={en ? 'Close' : '关闭'}
        onOpenChange={(v) => {
          if (!v) write(null)
        }}
      >
        <form
          className="fl-form"
          onSubmit={(e) => {
            e.preventDefault()
            patch({ text: draft?.trim() ?? '' })
            write(null)
            notify(en ? 'Note saved' : '批注已保存')
          }}
        >
          <Textarea
            label={en ? 'Personal observations' : '我的观察'}
            maxLength={450}
            rows={5}
            value={draft ?? ''}
            onChange={(e) => write(e.target.value)}
          />
          <div>
            <Button type="submit" disabled={!draft?.trim()}>
              {en ? 'Save note' : '保存批注'}
            </Button>
            {entry?.text && (
              <Button
                variant="secondary"
                onClick={() => {
                  patch({ text: '' })
                  write(null)
                  notify(en ? 'Note deleted' : '批注已删除')
                }}
              >
                {en ? 'Delete note' : '删除批注'}
              </Button>
            )}
          </div>
        </form>
      </Dialog>
    </div>
  )
}
