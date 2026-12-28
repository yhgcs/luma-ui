import { useState } from 'react'
import { Marquee, Combobox, InkStamp, MorphPanel, Button, Dialog } from 'luma-kit-react'
import { Plus, Check, Download, Ticket, ArrowUpRight, X } from 'lucide-react'
import { useEnglish, useNotice } from '../shared'
import { useSaved } from './storage'
import { films, dates, shows, slotTime, clashes, calendar, isItinerary, type Session } from './festival'
import { Playbill } from './Playbill'
import './kino.css'

export default function Kino() {
  const en = useEnglish(),
    lang = Number(en),
    notice = useNotice()
  const [day, date] = useState(0),
    [focus, set] = useState(shows[0])
  const [filter, pick] = useState('all')
  const [list, save] = useSaved<string[]>('kino', [], isItinerary)
  const [itinerary, view] = useState(false),
    [pending, ask] = useState<Session | null>(null)
  const chosen = shows.filter((s) => list.includes(s.id))
  const found = shows.filter((s) => s.day === day && (filter === 'all' || String(s.n) === filter))
  const film = focus.film
  const conflict = pending ? chosen.filter((s) => clashes(pending, s)) : []
  const mine = en ? 'My schedule' : '我的片单',
    all = en ? 'All films' : '全部影片'
  const replace = en ? 'Replace screening' : '替换场次'
  const when = (s: Session) => '05.' + (21 + s.day) + '　' + slotTime(s.start) + ' – ' + slotTime(s.end)
  function change(nextDay: number, nextFilter: string) {
    pick(nextFilter)
    date(nextDay)
    set(shows.find((s) => s.day === nextDay && (nextFilter === 'all' || String(s.n) === nextFilter))!)
  }
  function mark(s: Session) {
    if (list.includes(s.id)) {
      save(list.filter((id) => s.id !== id))
      return
    }
    if (chosen.some((added) => clashes(added, s))) {
      ask(s)
      return
    }
    save([...list, s.id])
    notice(en ? 'Added to your schedule' : '已加入片单')
  }
  function exportList() {
    const url = URL.createObjectURL(
      new Blob([calendar(chosen, en, new Date())], { type: 'text/calendar;charset=utf-8' }),
    )
    const a = document.createElement('a')
    a.href = url
    a.download = 'Kino.ics'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
  }
  return (
    <div className="ki-app">
      <header>
        <h1>
          Kino<span>✳</span>
        </h1>
        <p>
          {en ? 'Short Film Festival' : '短片影展'}
          <small>21—23 MAY　2027</small>
        </p>
        <button onClick={() => view(true)}>
          <Ticket size={18} />
          {mine} <b>{chosen.length}</b>
        </button>
      </header>
      <Marquee fade={false} label={en ? 'Pause headlines' : '暂停滚动标题'} speed={43}>
        {[0, 1, 2].map((n) => (
          <span key={n}>
            ✳　KINO　 /　{en ? 'SIX FILMS. THREE DAYS.' : '六部短片　三天放映'}　↘　05.21 — 05.23　 /　
            {en ? 'FICTIONAL PROGRAM' : '虚构片单'}
          </span>
        ))}
      </Marquee>
      <div className="ki-wrap">
        <section className="ki-spot">
          <div className="ki-playbill" key={focus.n}>
            <Playbill film={focus.n} />
          </div>
          <div className="ki-info">
            <div>
              <h2>{film.title[lang]}</h2>
              <p>
                {film.by} · {film.kind[lang]} · {film.length} min
              </p>
            </div>
            <InkStamp
              label={en ? 'Save selected film' : '收藏选中场次'}
              pressed={list.includes(focus.id)}
              onPressedChange={() => mark(focus)}
              ink="#be2c13"
            >
              {list.includes(focus.id) ? (en ? 'SAVED' : '已加入') : en ? '+ SAVE' : '+ 加入'}
            </InkStamp>
          </div>
          <MorphPanel summary={en ? 'Synopsis' : '影片简介'} className="ki-synopsis">
            {film.text[lang]}
          </MorphPanel>
        </section>
        <section className="ki-program">
          <div className="ki-title">
            <h2>
              {en ? 'Program' : '放映日程'}
              <sup> / 0{found.length}</sup>
            </h2>
            <Combobox
              label={en ? 'Filter films' : '筛选影片'}
              emptyLabel={en ? 'No films found' : '没有匹配影片'}
              items={[
                { value: 'all', label: all },
                ...films.map((f, i) => ({
                  label: f.title[lang],
                  value: String(i),
                  keywords: [f.by, ...f.title],
                })),
              ]}
              value={filter}
              onValueChange={(id) => change(day, id)}
            />
          </div>
          <div className="ki-dates">
            {dates.map((d, i) => (
              <button key={d} aria-pressed={i === day} onClick={() => change(i, filter)}>
                05.{21 + i}{' '}
                <small>
                  {en ? 'Day ' : '第 '}
                  {i + 1}
                  {en ? '' : ' 天'}
                </small>
              </button>
            ))}
          </div>
          <div className="ki-list">
            {found.map((s) => (
              <div key={s.id} data-current={s.id === focus.id}>
                <button aria-pressed={s.id === focus.id} onClick={() => set(s)}>
                  <span>
                    {slotTime(s.start)}
                    <small>{slotTime(s.end)}</small>
                  </span>
                  <div>
                    <Playbill film={s.n} mini />
                  </div>
                  <span>
                    {s.film.title[lang]}
                    <small>
                      {s.film.by}　/　{en ? 'Hall ' : '影厅 '}
                      {s.film.place}
                    </small>
                  </span>
                  <ArrowUpRight size={18} />
                </button>
                <button
                  aria-label={(en ? 'Save ' : '加入片单 ') + s.film.title[lang]}
                  aria-pressed={list.includes(s.id)}
                  onClick={() => mark(s)}
                >
                  {list.includes(s.id) ? <Check size={17} /> : <Plus size={17} />}
                </button>
              </div>
            ))}
          </div>
          <p className="ki-zone">
            UTC　/　{en ? 'Fictional screenings · Demo calendar only' : '模拟放映场次 · 日程仅供演示'}
          </p>
        </section>
      </div>
      <Dialog
        open={!!pending || itinerary}
        onOpenChange={(v) => {
          if (!v) {
            ask(null)
            view(false)
          }
        }}
        title={pending ? (en ? 'Screening conflict' : '场次冲突') : mine}
        closeLabel={en ? 'Close' : '关闭'}
        className="ki-dialog"
      >
        <div className="ki-saved">
          {pending ? (
            <p>
              {pending.film.title[lang]} · {when(pending)}
              <br />
              {en ? 'Overlaps with the screening below. Replace it?' : '与下面的场次重叠，是否替换？'}
            </p>
          ) : !chosen.length ? (
            <p>
              {en
                ? 'Add films from the program to build your schedule.'
                : '点按日程中的加号，把影片加入片单。'}
            </p>
          ) : (
            <p>{en ? 'May 2027 · UTC · Demo only' : '2027 年 5 月 · UTC · 仅作演示'}</p>
          )}
          {(pending ? conflict : chosen).map((s) => (
            <div key={s.id}>
              <span>
                <b>{s.film.title[lang]}</b>
                <small>{when(s)}</small>
              </span>
              {!pending && (
                <Button
                  variant="ghost"
                  aria-label={(en ? 'Remove ' : '移除 ') + s.film.title[lang]}
                  onClick={() => mark(s)}
                >
                  <X size={16} />
                </Button>
              )}
            </div>
          ))}
          {pending ? (
            <Button
              variant="solid"
              onClick={() => {
                save([...chosen.filter((s) => !clashes(s, pending)).map((s) => s.id), pending.id])
                ask(null)
                notice(en ? 'Screening replaced' : '已替换场次')
              }}
            >
              {replace}
            </Button>
          ) : (
            chosen.length > 0 && (
              <Button variant="solid" onClick={exportList}>
                <Download size={15} />
                {en ? 'Export calendar' : '导出日历'} .ics
              </Button>
            )
          )}
        </div>
      </Dialog>
    </div>
  )
}
