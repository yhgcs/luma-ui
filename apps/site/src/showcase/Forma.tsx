import { useEffect, useRef, useState } from 'react'
import {
  ActionMenu,
  BezierEditor,
  Button,
  GradientEditor,
  Input,
  KineticType,
  Scrubber,
  Segmented,
  TransformBox,
} from 'luma-kit-react'
import {
  ArrowDownToLine,
  ChevronDown,
  FileImage,
  Film,
  Image as ImageIcon,
  Pause,
  Play,
  Redo2,
  RotateCcw,
  Undo2,
} from 'lucide-react'
import { useEnglish, useNotice } from '../shared'
import { designs, ease, frames, inks, seconds, type Design } from './poster'
import { PosterArt } from './PosterArt'
import { exportPoster } from './exportPoster'
import './forma.css'

const duration = seconds * 1000
type History = { past: Design[]; present: Design; future: Design[]; key: string; time: number }

function useHistory() {
  const [history, set] = useState<History>({
    past: [],
    present: designs[0],
    future: [],
    key: '',
    time: 0,
  })
  function edit(next: Partial<Design>, key = '') {
    const time = performance.now()
    set((old) => {
      const merge = key && key === old.key && time - old.time < 650
      return {
        key,
        time,
        present: { ...old.present, ...next },
        future: [],
        past: merge ? old.past : [...old.past.slice(-49), old.present],
      }
    })
  }
  function undo() {
    set((h) =>
      h.past.length
        ? {
            past: h.past.slice(0, -1),
            present: h.past[h.past.length - 1],
            future: [h.present, ...h.future],
            key: '',
            time: 0,
          }
        : h,
    )
  }
  function redo() {
    set((h) =>
      h.future.length
        ? {
            past: [...h.past, h.present],
            present: h.future[0],
            future: h.future.slice(1),
            key: '',
            time: 0,
          }
        : h,
    )
  }
  useEffect(() => {
    function shortcuts(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLInputElement ||
        e.isComposing ||
        !(e.metaKey || e.ctrlKey) ||
        e.key.toLowerCase() !== 'z'
      )
        return
      e.preventDefault()
      if (e.shiftKey) redo()
      else undo()
    }
    window.addEventListener('keydown', shortcuts)
    return () => window.removeEventListener('keydown', shortcuts)
  }, [])
  return {
    design: history.present,
    edit,
    undo,
    redo,
    canUndo: !!history.past.length,
    canRedo: !!history.future.length,
  }
}

function usePlayback() {
  const [frame, set] = useState(0)
  const last = useRef(0)
  const [playing, play] = useState(
    () => typeof matchMedia !== 'undefined' && !matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    if (!playing) return
    const start = performance.now() - (last.current * duration) / frames
    let raf = 0
    function advance(now: number) {
      const tick = Math.floor((Math.max(0, now - start) / duration) * frames) % frames
      last.current = tick
      set(tick)
      raf = requestAnimationFrame(advance)
    }
    raf = requestAnimationFrame(advance)
    return () => cancelAnimationFrame(raf)
  }, [playing])
  useEffect(() => {
    const pref = matchMedia('(prefers-reduced-motion: reduce)')
    const pause = () => {
      if (pref.matches) play(false)
    }
    pref.addEventListener('change', pause)
    return () => pref.removeEventListener('change', pause)
  }, [])
  function seek(tick: number) {
    play(false)
    last.current = tick
    set(tick)
  }
  return { playing, play, frame, seek }
}

function typeSize(text: string) {
  const units = Array.from(text).reduce(
    (total, c) => total + (/[A-Z]/.test(c) ? 0.72 : /[a-z0-9 ]/.test(c) ? 0.54 : 0.97),
    0,
  )
  return Math.min(36, 83 / Math.max(1, units)) + 'cqw'
}

export default function Forma() {
  const en = useEnglish(),
    notify = useNotice()
  const { design, edit, undo, redo, canUndo, canRedo } = useHistory()
  const { frame, seek, playing, play } = usePlayback()
  const stage = useRef<HTMLDivElement>(null)
  const [saving, busy] = useState(false)
  const { title, layout, stops, position, curve, effect } = design
  const phase = ease(curve, frame / frames)
  const save = en ? 'Export' : '导出'
  const back = en ? 'Undo' : '撤销'
  const forward = en ? 'Redo' : '重做'
  const move = en ? 'Position lettering' : '移动文字'
  const curveLabel = en ? 'Timing curve' : '缓动曲线'
  const colors = en ? 'Gradient' : '渐变色'
  const effects = en ? 'Letter motion' : '文字动效'
  const playLabel = playing ? (en ? 'Pause' : '暂停') : en ? 'Play' : '播放'
  const rewind = en ? 'Go to start' : '回到起点'
  const template = en ? 'Templates' : '模板'
  const timer = (tick: number) => ((tick * seconds) / frames).toFixed(2) + ' s'
  async function download(format: string) {
    if (!stage.current || saving) return
    busy(true)
    play(false)
    try {
      await exportPoster(stage.current, design, format)
      notify(en ? 'Poster exported' : '海报已导出')
    } catch {
      notify(en ? 'Could not export. Try the SVG frame.' : '导出失败，请尝试静态 SVG')
    } finally {
      busy(false)
    }
  }
  return (
    <div className="fo-app">
      <header className="fo-bar">
        <h1>
          <i aria-hidden="true" />
          Forma
        </h1>
        <span>{en ? 'Motion poster' : '动态海报'}</span>
        <button aria-label={back} title={back} onClick={undo} disabled={!canUndo}>
          <Undo2 size={18} />
        </button>
        <button aria-label={forward} title={forward} onClick={redo} disabled={!canRedo}>
          <Redo2 size={18} />
        </button>
        <ActionMenu
          label={save}
          disabled={saving}
          trigger={
            <>
              <ArrowDownToLine size={17} />
              {save}
              <ChevronDown size={14} />
            </>
          }
          onSelect={download}
          items={[
            { value: 'motion', label: en ? 'Animated SVG' : '动画 SVG', icon: <Film size={17} /> },
            {
              value: 'png',
              label: en ? 'PNG frame · 1600 × 2000' : '静态 PNG · 1600 × 2000',
              icon: <ImageIcon size={17} />,
            },
            { value: 'svg', label: en ? 'SVG frame' : '静态 SVG', icon: <FileImage size={17} /> },
          ]}
        />
      </header>
      <div className="fo-work">
        <section className="fo-space" aria-label={en ? 'Canvas' : '画布'}>
          <div className="fo-templates" role="group" aria-label={template}>
            {designs.map((d, i) => (
              <button
                key={i}
                aria-pressed={layout === i}
                title={template + ' ' + d.title}
                onClick={() => edit(d)}
              >
                <PosterArt mini design={d} progress={0.18} />
                <span>{d.title}</span>
              </button>
            ))}
          </div>
          <div className="fo-stage" ref={stage} style={{ color: inks[layout] }}>
            <PosterArt design={design} progress={phase} />
            <TransformBox
              label={move}
              labels={en ? { scale: 'Scale', rotate: 'Rotate' } : { scale: '缩放', rotate: '旋转' }}
              value={position}
              onValueChange={(position) => edit({ position }, 'position')}
            >
              <span className="fo-letters" style={{ fontSize: typeSize(title) }}>
                <KineticType
                  text={title || ' '}
                  className="fo-word"
                  progress={phase}
                  amplitude={0.75}
                  effect={effect}
                />
              </span>
            </TransformBox>
          </div>
          <div className="fo-timeline">
            <button aria-label={rewind} title={rewind} onClick={() => seek(0)}>
              <RotateCcw size={17} />
            </button>
            <button aria-label={playLabel} title={playLabel} onClick={() => play(!playing)}>
              {playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
            </button>
            <Scrubber
              label={en ? 'Animation timeline' : '动画时间轴'}
              value={frame}
              max={frames}
              onValueChange={seek}
              majorEvery={15}
              tickSpacing={6}
              formatValue={timer}
            />
            <span>{seconds.toFixed(2)} s</span>
          </div>
        </section>
        <section className="fo-tools" aria-label={en ? 'Poster settings' : '海报设置'}>
          <div className="fo-type">
            <Input
              label={en ? 'Headline' : '海报文字'}
              value={title}
              maxLength={20}
              onChange={(e) => edit({ title: e.target.value }, 'text')}
            />
            <Segmented
              label={effects}
              stretch
              value={effect}
              onValueChange={(value) => edit({ effect: value as Design['effect'] })}
              options={[
                { label: en ? 'Wave' : '波浪', value: 'wave' },
                { label: en ? 'Arch' : '弧形', value: 'arc' },
                { label: en ? 'Stretch' : '伸展', value: 'stretch' },
              ]}
            />
            <div className="fo-coords">
              <span>X {Math.round(position.x)}</span>
              <span>Y {Math.round(position.y)}</span>
              <span>× {position.scale.toFixed(2)}</span>
              <span>{Math.round(position.rotate)}°</span>
            </div>
          </div>
          <div>
            <h2>{colors}</h2>
            <GradientEditor
              label={colors}
              value={stops}
              onValueChange={(stops) => edit({ stops }, 'gradient')}
              maxStops={6}
              labels={
                en ? undefined : { stop: '色标', color: '色标颜色', add: '添加色标', remove: '删除色标' }
              }
            />
          </div>
          <div className="fo-timing">
            <h2>
              {curveLabel}
              <button onClick={() => edit({ curve: [0, 0, 1, 1] })}>{en ? 'Linear' : '线性'}</button>
              <button onClick={() => edit({ curve: [0.58, -0.33, 0.3, 1.36] })}>
                {en ? 'Spring' : '回弹'}
              </button>
            </h2>
            <BezierEditor
              label={curveLabel}
              value={curve}
              onValueChange={(curve) => edit({ curve }, 'curve')}
              progress={frame / frames}
            />
            <div className="fo-coords">
              {curve.map((n, i) => (
                <span key={i}>{n.toFixed(2)}</span>
              ))}
            </div>
          </div>
          <Button variant="secondary" pill onClick={() => edit(designs[layout])}>
            <RotateCcw size={15} />
            {en ? 'Restore template' : '恢复模板'}
          </Button>
        </section>
      </div>
    </div>
  )
}
