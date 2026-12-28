import { useEffect, useState } from 'react'
import {
  Orbit,
  BookMarked,
  Feather,
  Plus,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Trash2,
  Compass as North,
  PenLine,
  Pause,
  Play,
} from 'lucide-react'
import { Planet, Starfield, Compass, RadialMenu, Dialog, Button, Textarea, Switch } from 'luma-kit-react'
import { useEnglish, useNotice } from '../shared'
import { useSaved } from './storage'
import { worlds, recordsOK, type Observation } from './observation'
import './astra.css'

export default function Astra() {
  const en = useEnglish(),
    lang = Number(en),
    notify = useNotice()
  const [logs, save] = useSaved<Observation[]>('astra', [], recordsOK)
  const [index, set] = useState(0),
    [angle, turn] = useState<number>(worlds[0].start)
  const [moving, spin] = useState(false),
    [drifting, drift] = useState(true)
  const [mode, open] = useState<'list' | 'write' | 'remove' | null>(null)
  const [text, write] = useState(''),
    [editing, edit] = useState<string>()
  const [warp, fly] = useState(false)
  const world = worlds[index],
    log = en ? 'Field notes' : '观测手记',
    add = en ? 'Add note' : '写下观测',
    close = en ? 'Close' : '关闭'
  const play = moving ? (en ? 'Pause rotation' : '暂停自转') : en ? 'Start rotation' : '开始自转'
  const item = logs.find((s) => s.id === editing)
  function view(i: number, nextAngle = worlds[i].start as number) {
    fly(i !== index)
    set(i)
    turn(nextAngle)
    spin(false)
    open(null)
  }
  useEffect(() => {
    if (!warp) return
    const t = setTimeout(() => fly(false), 730)
    return () => clearTimeout(t)
  }, [warp, index])
  useEffect(() => {
    if (!moving || mode) return
    const clock = setInterval(() => {
      if (!document.hidden) turn((a) => (a + 1) % 360)
    }, 72)
    return () => clearInterval(clock)
  }, [moving, mode])
  function compose(s?: Observation) {
    edit(s?.id)
    write(s?.text ?? '')
    spin(false)
    open('write')
  }
  const actions = [
    { id: 'note', icon: <Feather size={18} />, label: add },
    { id: 'spin', icon: moving ? <Pause size={18} /> : <Play size={18} />, label: play },
    { id: 'reset', icon: <RotateCcw size={18} />, label: en ? 'Reset bearing' : '还原方位' },
    { id: 'log', icon: <BookMarked size={18} />, label: log },
  ]
  function select(id: string) {
    if (id === 'note') compose()
    else if (id === 'log') open('list')
    else if (id === 'reset') view(index)
    else spin(!moving)
  }
  function move(n: number) {
    spin(false)
    turn(n)
  }
  return (
    <div className="as-app" data-world={index}>
      <div className="as-sky">
        <Starfield count={1250} speed={warp ? 10 : 0.55} paused={!drifting} />
      </div>
      <div className="as-shell">
        <header>
          <h1>
            <Orbit size={29} strokeWidth={1.45} />
            Astra
          </h1>
          <div className="as-switch">
            {worlds.map((w, i) => (
              <button key={w.name} aria-pressed={index === i} onClick={() => view(i)}>
                <i data-sphere={i} />
                {w.name}
              </button>
            ))}
          </div>
          <button className="as-notes" onClick={() => open('list')}>
            <BookMarked size={17} />
            {log}
            <b>{logs.length}</b>
          </button>
        </header>
        <section className="as-stage">
          <div className="as-lens" key={world.name}>
            <Planet
              label={en ? 'Longitude' : '星球经度'}
              value={angle}
              onValueChange={move}
              size={1680}
              surface={world.surface}
            />
          </div>
          <div className="as-story" key={index}>
            <span className="as-kicker">
              <i /> AX — 0{index + 1} / {world.kind[lang]}
            </span>
            <h2>{world.name}</h2>
            <p>{world.detail[lang]}</p>
            <dl>
              <div>
                <dt>{en ? 'Year' : '公转周期'}</dt>
                <dd>
                  {world.period} <small>{en ? 'days' : '天'}</small>
                </dd>
              </div>
              <div>
                <dt>{en ? 'Moons' : '卫星'}</dt>
                <dd>{String(world.moons).padStart(2, '0')}</dd>
              </div>
            </dl>
            <button className="as-write" onClick={() => compose()}>
              <Plus size={18} />
              {add}
            </button>
          </div>
          <div className="as-tools">
            <RadialMenu
              trigger={<North size={23} />}
              label={en ? 'Observation tools' : '观测工具'}
              items={actions}
              onSelect={select}
            />
          </div>
        </section>
        <div className="as-instruments">
          <div className="as-arrows">
            <button
              aria-label={en ? 'Previous planet' : '上一颗行星'}
              onClick={() => view((index + 2) % 3)}
            >
              <ChevronLeft size={18} />
            </button>
            <button aria-label={en ? 'Next planet' : '下一颗行星'} onClick={() => view((index + 1) % 3)}>
              <ChevronRight size={18} />
            </button>
            <small>{en ? 'Fictional atlas' : '虚构星图'}</small>
          </div>
          <Compass label={en ? 'Bearing' : '观测方向'} value={angle} onValueChange={move} />
          <div className="as-drift">
            <Switch label={en ? 'Stars' : '星流'} size="sm" checked={drifting} onCheckedChange={drift} />
            <button aria-label={play} title={play} onClick={() => spin(!moving)}>
              {moving ? <Pause size={16} /> : <Play size={16} />}
            </button>
          </div>
        </div>
      </div>
      <Dialog
        open={!!mode}
        title={
          mode === 'list'
            ? log
            : mode === 'remove'
              ? en
                ? 'Delete note?'
                : '删除这条观测？'
              : editing
                ? en
                  ? 'Edit note'
                  : '编辑手记'
                : add
        }
        closeLabel={close}
        onOpenChange={(v) => {
          if (!v) open(null)
        }}
      >
        {mode === 'list' ? (
          <div className="as-log">
            {!logs.length && (
              <p>
                {en
                  ? 'Save a note to return to this exact longitude.'
                  : '记下此刻的经度，下次就能回到同一片星空。'}
              </p>
            )}
            {logs.map((s) => (
              <article key={s.id}>
                <button onClick={() => view(s.world, s.angle)}>
                  <strong>
                    {worlds[s.world].name} · {s.angle}°
                  </strong>
                  <span>{s.text}</span>
                </button>
                <button aria-label={(en ? 'Edit ' : '编辑 ') + s.text} onClick={() => compose(s)}>
                  <PenLine size={17} />
                </button>
                <button
                  aria-label={(en ? 'Delete ' : '删除 ') + s.text}
                  onClick={() => {
                    edit(s.id)
                    open('remove')
                  }}
                >
                  <Trash2 size={17} />
                </button>
              </article>
            ))}
            <Button onClick={() => compose()}>{add}</Button>
          </div>
        ) : mode === 'remove' ? (
          <div className="as-log">
            <p>{item?.text}</p>
            <Button
              variant="danger"
              onClick={() => {
                save(logs.filter((l) => l.id !== editing))
                open('list')
              }}
            >
              {en ? 'Delete' : '确认删除'}
            </Button>
            <Button variant="secondary" onClick={() => open('list')}>
              {en ? 'Cancel' : '取消'}
            </Button>
          </div>
        ) : (
          <form
            className="as-log"
            onSubmit={(e) => {
              e.preventDefault()
              if (!text.trim() || (!editing && logs.length >= 60)) return
              save(
                item
                  ? logs.map((s) => (s === item ? { ...s, text: text.trim() } : s))
                  : [{ id: Date.now().toString(), world: index, angle, text: text.trim() }, ...logs],
              )
              open(item ? 'list' : null)
              notify(en ? 'Note saved' : '观测已保存')
            }}
          >
            <strong>
              {worlds[item?.world ?? index].name} · {item?.angle ?? angle}°
            </strong>
            <Textarea
              rows={4}
              maxLength={240}
              label={en ? 'Observation' : '观测内容'}
              value={text}
              onChange={(e) => write(e.target.value)}
            />
            {logs.length >= 60 && !editing ? (
              <p>{en ? 'Delete a note to make room.' : '已保存 60 条手记，请先删除一条。'}</p>
            ) : (
              <Button type="submit" disabled={!text.trim()}>
                {en ? 'Save note' : '保存手记'}
              </Button>
            )}
          </form>
        )}
      </Dialog>
    </div>
  )
}
