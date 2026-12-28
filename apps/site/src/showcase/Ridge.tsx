import { useEffect, useMemo, useState } from 'react'
import {
  MountainSnow,
  Flag,
  Route,
  ArrowUpRight,
  Clock3,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  Bookmark,
  BookmarkCheck,
  Trash2,
} from 'lucide-react'
import { PanZoom, PathProgress, ElevationChart, TimePicker, Button, Slider, Dialog } from 'luma-kit-react'
import { useEnglish, useNotice } from '../shared'
import { useSaved } from './storage'
import { Terrain } from './Terrain'
import { trails, samples, clock, validTrips, type Trip } from './trails'
import './ridge.css'

export default function Ridge() {
  const en = useEnglish(),
    l = Number(en),
    notify = useNotice()
  const [plans, save] = useSaved<Trip[]>('ridge', [], validTrips)
  const [route, choose] = useState(0)
  const [time, depart] = useState('07:30')
  const [pace, setPace] = useState(100)
  const [progress, seek] = useState(36)
  const [running, play] = useState(false)
  const [dialog, open] = useState<'plans' | 'clock' | null>(null)
  const [draft, write] = useState(time)
  const current = trails[route]
  const { values, ascent } = useMemo(() => samples(current.points), [current])
  const duration = Math.round((current.minutes * 100) / pace)
  const markers = [current.points[0], current.points.at(-1)!]
  const position = (current.distance * progress) / 100
  const remaining = duration * (1 - progress / 100)
  const arrival = clock(time, duration)
  const marked = plans.find((p) => p.route === route && p.time === time && p.pace === pace)
  const start = en ? 'Departure' : '出发时间',
    end = en ? 'Arrival' : '抵达时间',
    speed = en ? 'Pace' : '行进速度',
    heading = en ? 'My plans' : '我的计划'
  const km = (v: number) => v.toFixed(1) + ' km'
  const metres = (v: number) => Math.round(v) + ' m'
  const format = (v: number) =>
    km((v * current.distance) / 100) + ' · ' + clock(time, (v / 100) * duration)
  const durationText = (n: number) =>
    Math.floor(n / 60) + (en ? ' h ' : ' 时 ') + (n % 60) + (en ? ' min' : ' 分')
  function reset(n: number) {
    play(false)
    seek(0)
    choose(n)
  }
  function inspect(n: number) {
    play(false)
    seek(n)
  }
  function mark() {
    if (marked) {
      save(plans.filter((p) => p !== marked))
      notify(en ? 'Plan removed' : '已取消保存')
      return
    }
    if (plans.length >= 12) {
      open('plans')
      return
    }
    save([{ route, time, pace }, ...plans])
    notify(en ? 'Plan saved' : '计划已保存')
  }
  useEffect(() => {
    if (!running) return
    const started = performance.now() - progress * 145
    const timer = setInterval(() => {
      const percent = Math.min(100, (performance.now() - started) / 145)
      seek(percent)
      if (percent === 100) play(false)
    }, 50)
    return () => clearInterval(timer)
  }, [running])
  return (
    <div className="rg-app">
      <header>
        <h1>
          <MountainSnow size={30} />
          Ridge
        </h1>
        <span>{en ? 'Field atlas' : '山径图集'}</span>
        <button
          onClick={() => {
            play(false)
            open('plans')
          }}
        >
          <Bookmark size={16} />
          {heading}
          <b>{plans.length}</b>
        </button>
      </header>
      <div className="rg-work">
        <div className="rg-title">
          <div className="rg-trips" role="group" aria-label={en ? 'Choose a trail' : '选择山径'}>
            {trails.map((trail, n) => (
              <button type="button" key={n} onClick={() => reset(n)} aria-pressed={n === route}>
                {trail.region[l]}
              </button>
            ))}
          </div>
          <small>
            R – 0{route + 1} &nbsp; / &nbsp; {en ? 'FICTIONAL TRAIL' : '虚构路线'}
          </small>
          <h2>{current.title[l]}</h2>
          <div className="rg-metrics">
            <div>
              <Route size={16} />
              {en ? 'Distance' : '全程'}
              <strong>{km(current.distance)}</strong>
            </div>
            <div>
              <ArrowUpRight size={16} />
              {en ? 'Ascent' : '累计爬升'}
              <strong>{metres(ascent)}</strong>
            </div>
            <div>
              <Clock3 size={16} />
              {en ? 'Time' : '预计用时'}
              <strong>{durationText(duration)}</strong>
            </div>
          </div>
        </div>
        <div className="rg-schedule">
          <button
            type="button"
            className="rg-when"
            onClick={() => {
              play(false)
              write(time)
              open('clock')
            }}
          >
            <span>
              {start}
              <strong>{time}</strong>
            </span>
            <i />
            <span>
              {end}
              <strong>{arrival}</strong>
            </span>
            <ChevronRight size={18} />
          </button>
          <div className="rg-pace">
            <label>{speed}</label>
            <output>{Math.round(pace)}%</output>
            <Slider aria-label={speed} min={70} max={150} step={5} value={pace} onValueChange={setPace} />
          </div>
          <Button onClick={mark} aria-pressed={!!marked}>
            {marked ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
            {marked ? (en ? 'Saved plan' : '已保存计划') : en ? 'Save plan' : '保存计划'}
          </Button>
        </div>
        <section className="rg-terrain">
          <PanZoom
            label={en ? 'Relief map' : '地形图'}
            key={route}
            maxScale={4}
            labels={{
              zoomIn: en ? 'Zoom in' : '放大地图',
              zoomOut: en ? 'Zoom out' : '缩小地图',
              reset: en ? 'Reset map' : '地图复位',
            }}
          >
            <div className="rg-map">
              <Terrain />
              <PathProgress
                label={en ? 'Trail progress' : '山径进度'}
                points={current.points}
                value={progress}
                onValueChange={inspect}
                thickness={5}
                color="#d44312"
                track="#384239"
                formatValue={format}
              />
              {markers.map(({ x, y }, i) =>
                i === 1 && route === 1 ? null : (
                  <span
                    className="rg-marker"
                    key={i}
                    style={{ left: x + '%', top: y + '%' }}
                    aria-hidden="true"
                  >
                    {i === 1 ? <Flag size={13} fill="currentColor" /> : 'A'}
                  </span>
                ),
              )}
            </div>
          </PanZoom>
          <div className="rg-orientation" aria-hidden="true">
            N<i />
          </div>
          <div className="rg-readout">
            {km(position)} <i /> {clock(time, duration - remaining)}
          </div>
        </section>
        <section className="rg-profile">
          <div className="rg-chart-head">
            <button
              className="rg-play"
              type="button"
              onClick={() => {
                if (progress >= 100) seek(0)
                play(!running)
              }}
            >
              {running ? <Pause size={15} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
              {running ? (en ? 'Pause' : '暂停') : en ? 'Replay trail' : '回放行程'}
            </button>
            <button type="button" onClick={() => inspect(0)} aria-label={en ? 'Restart' : '回到起点'}>
              <RotateCcw size={16} />
            </button>
            <span>
              {en ? 'Remaining' : '剩余'} &nbsp; <b>{durationText(Math.round(remaining))}</b>
            </span>
          </div>
          <ElevationChart
            label={en ? 'Elevation profile' : '海拔曲线'}
            values={values}
            value={progress}
            onValueChange={inspect}
            height={83}
            formatHeight={metres}
            color="#3f6b52"
          />
          <div className="rg-scale">
            <span>0 km</span>
            <span>{km(current.distance / 2)}</span>
            <span>{km(current.distance)}</span>
          </div>
        </section>
      </div>
      <Dialog
        open={!!dialog}
        title={dialog === 'clock' ? start : heading}
        closeLabel={en ? 'Close' : '关闭'}
        onOpenChange={(v) => {
          if (!v) open(null)
        }}
      >
        {dialog === 'clock' ? (
          <div className="rg-clock">
            <TimePicker
              label={start}
              labels={{ hour: en ? 'Hours' : '小时', minute: en ? 'Minutes' : '分钟' }}
              minuteStep={5}
              value={draft}
              onValueChange={write}
              size={235}
            />
            <p>
              {end} &nbsp; {clock(draft, duration)}
            </p>
            <Button
              onClick={() => {
                depart(draft)
                open(null)
              }}
            >
              {en ? 'Apply time' : '应用时间'}
            </Button>
          </div>
        ) : (
          <div className="rg-saved">
            {plans.length === 0 && (
              <p>
                {en
                  ? 'Save a trail with your departure time and pace.'
                  : '选好山径、出发时间和速度后即可保存计划。'}
              </p>
            )}
            {plans.length === 12 && (
              <p>
                {en ? 'Remove one plan to save another.' : '已经保存 12 条计划，删除一条后可继续保存。'}
              </p>
            )}
            {plans.map((p, i) => (
              <div key={i}>
                <button
                  type="button"
                  onClick={() => {
                    reset(p.route)
                    depart(p.time)
                    setPace(p.pace)
                    open(null)
                  }}
                >
                  <strong>{trails[p.route].title[l]}</strong>
                  <span>
                    {p.time} · {p.pace}% · {km(trails[p.route].distance)}
                  </span>
                </button>
                <Button
                  variant="ghost"
                  aria-label={(en ? 'Remove ' : '删除 ') + trails[p.route].title[l] + ' ' + p.time}
                  onClick={() => save(plans.filter((plan) => plan !== p))}
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            ))}
          </div>
        )}
      </Dialog>
    </div>
  )
}
