import { useState, useRef } from 'react'
import {
  DPad,
  Marquee,
  PixelCanvas,
  SpritePlayer,
  Slider,
  Button,
  Dialog,
  type PixelFrame,
} from 'luma-kit-react'
import {
  Download,
  Undo2,
  Redo2,
  Grid3X3,
  Eraser,
  CopyPlus,
  Plus,
  Trash2,
  Play,
  Pause,
  RotateCcw,
  Gamepad2,
  FileImage,
  Clapperboard,
} from 'lucide-react'
import { useEnglish, useNotice } from '../shared'
import { useSaved } from './storage'
import {
  colors,
  side,
  exportSprite,
  frameChange,
  validBook,
  shift,
  starter,
  type SpriteBook,
} from './sprites'
import './pico.css'

export default function Pico() {
  const en = useEnglish(),
    notice = useNotice()
  const [book, save] = useSaved<SpriteBook>('pico', starter, validBook)
  const latest = useRef(book)
  const [color, pick] = useState(colors[4]),
    [play, run] = useState(true),
    [grid, lines] = useState(true)
  const [mode, open] = useState<'reset' | 'export' | null>(null)
  const undo = useRef<SpriteBook[]>([]),
    redo = useRef<SpriteBook[]>([])
  const { frames, index, fps } = book
  const frame = frames[index]
  const name = (i: number) => (en ? 'Frame ' : '第 ') + (i + 1) + (en ? '' : ' 帧')
  const labels = en
    ? ['Ink', 'Cream', 'Butter', 'Orange', 'Pink', 'Violet', 'Blue', 'Cyan', 'Mint', 'Cocoa']
    : ['墨黑', '奶白', '蛋黄', '橘色', '樱粉', '紫罗兰', '蓝色', '青色', '薄荷', '可可']
  const repeat = en ? 'Duplicate frame' : '复制帧',
    reverse = en ? 'Undo' : '撤销'
  const out = en ? 'Export' : '导出',
    reset = en ? 'Restore sample' : '恢复示例'
  const ink = en ? 'Brush color' : '画笔颜色'
  function update(next: SpriteBook, record = true) {
    if (latest.current === next) return
    if (record) {
      undo.current = [...undo.current.slice(-39), latest.current]
      redo.current = []
    }
    latest.current = next
    save(next)
  }
  function history(back = true) {
    const [source, target] = back ? [undo.current, redo.current] : [redo.current, undo.current]
    const last = source.pop()
    if (!last) return
    target.push(latest.current)
    update(last, false)
  }
  function draw(pixels: PixelFrame) {
    const b = latest.current
    update({ ...b, frames: b.frames.map((f, i) => (i === b.index ? pixels : f)) })
  }
  function change(action: 'copy' | 'add' | 'remove') {
    const next = frameChange(book, action)
    update(next)
    requestAnimationFrame(() =>
      document
        .getElementById('pi-frame-' + next.index)
        ?.scrollIntoView({ block: 'nearest', inline: 'nearest' }),
    )
  }
  function download(animated: boolean) {
    try {
      exportSprite(book, animated)
      open(null)
      notice(en ? 'Export ready' : '导出完成')
    } catch {
      notice(en ? 'Could not export. Try again.' : '导出失败，请重试。')
    }
  }
  return (
    <div className="pi-app">
      <header>
        <h1>
          <Gamepad2 size={32} /> Pico<span>✦</span>
        </h1>
        <Marquee label={en ? 'Pause banner' : '暂停横幅'} speed={28}>
          <b>✦　P I X E L　 C L U B</b>
          <span>◆　16 × 16</span>
          <span>✳　{en ? 'LOCAL SAVE' : '本地自动保存'}</span>
        </Marquee>
        <Button variant="solid" pill onClick={() => open('export')}>
          <Download size={16} />
          {out}
        </Button>
      </header>
      <div className="pi-layout">
        <div className="pi-editor">
          <div className="pi-top">
            <h2>
              {en ? 'Canvas' : '画布'} <span>16 × 16</span>
            </h2>
            <div>
              <button aria-label={reverse} disabled={!undo.current.length} onClick={() => history()}>
                <Undo2 size={18} />
              </button>
              <button
                aria-label={en ? 'Redo' : '重做'}
                disabled={!redo.current.length}
                onClick={() => history(false)}
              >
                <Redo2 size={18} />
              </button>
              <button
                aria-label={en ? 'Show grid' : '显示网格'}
                aria-pressed={grid}
                onClick={() => lines(!grid)}
              >
                <Grid3X3 size={17} />
              </button>
              <button aria-label={reset} onClick={() => open('reset')}>
                <RotateCcw size={16} />
              </button>
            </div>
          </div>
          <div className="pi-panel">
            <div className="pi-palette" role="group" aria-label={ink}>
              {colors.map((c, i) => (
                <button
                  key={c}
                  aria-pressed={c === color}
                  title={labels[i]}
                  aria-label={labels[i]}
                  onClick={() => pick(c)}
                  style={{ background: c }}
                />
              ))}
              <button aria-label={en ? 'Erase' : '橡皮擦'} aria-pressed={!color} onClick={() => pick('')}>
                <Eraser size={15} />
              </button>
            </div>
            <div className="pi-paper">
              <PixelCanvas
                columns={side}
                value={frame}
                onValueChange={draw}
                color={color}
                grid={grid}
                label={en ? 'Draw pixels' : '像素绘制'}
              />
            </div>
          </div>
          <div className="pi-top">
            <h2>
              {en ? 'Frames' : '时间轴'}{' '}
              <span>
                {index + 1} / {frames.length}
              </span>
            </h2>
            <div>
              <button
                disabled={frames.length === 12}
                onClick={() => change('add')}
                aria-label={en ? 'Add blank frame' : '新增空白帧'}
              >
                <Plus size={18} />
              </button>
              <button disabled={frames.length === 12} onClick={() => change('copy')} aria-label={repeat}>
                <CopyPlus size={18} />
              </button>
              <button
                disabled={frames.length === 1}
                onClick={() => change('remove')}
                aria-label={en ? 'Delete frame' : '删除当前帧'}
              >
                <Trash2 size={17} />
              </button>
            </div>
          </div>
          <div className="pi-strip">
            {frames.map((pixels, i) => (
              <button
                type="button"
                key={i}
                id={'pi-frame-' + i}
                onClick={() => update({ ...book, index: i }, false)}
                aria-pressed={i === index}
                aria-label={name(i)}
              >
                <SpritePlayer frames={[pixels]} columns={side} label={name(i)} paused />
              </button>
            ))}
          </div>
        </div>
        <section className="pi-console">
          <div className="pi-device">
            <div className="pi-glass">
              <div className="pi-led">
                <i data-play={play} />
                PICO POCKET <b>▴▴▴</b>
              </div>
              <div className="pi-display">
                <SpritePlayer
                  frames={frames}
                  label={en ? 'Animation preview' : '动画预览'}
                  columns={side}
                  fps={fps}
                  startFrame={index}
                  paused={!play}
                  key={play ? 'live' : 'still'}
                />
              </div>
            </div>
            <div className="pi-rate">
              <button
                aria-label={
                  play ? (en ? 'Pause playback' : '暂停播放') : en ? 'Play animation' : '播放动画'
                }
                onClick={() => run(!play)}
              >
                {play ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
              </button>
              <Slider
                aria-label={en ? 'Frame rate' : '帧率'}
                min={1}
                max={20}
                value={fps}
                onValueChange={(n) => update({ ...book, fps: n }, false)}
              />
              <b>{fps} FPS</b>
            </div>
            <div className="pi-controls">
              <DPad
                label={en ? 'Shift entire frame' : '移动整帧'}
                labels={
                  en
                    ? { left: 'Shift left', right: 'Shift right', up: 'Shift up', down: 'Shift down' }
                    : { left: '左移', right: '右移', up: '上移', down: '下移' }
                }
                onPress={(d) => draw(shift(latest.current.frames[latest.current.index], d))}
              />
              <div className="pi-action">
                <button
                  disabled={!undo.current.length}
                  aria-label={'B · ' + reverse}
                  onClick={() => history()}
                >
                  B
                </button>
                <button
                  disabled={frames.length >= 12}
                  aria-label={'A · ' + repeat}
                  onClick={() => change('copy')}
                >
                  A
                </button>
              </div>
            </div>
            <div className="pi-hints">
              <b>✚</b> {en ? 'Move' : '移动'}　 <b>B</b> {reverse}　 <b>A</b> {en ? 'Copy' : '复制'}
              <i />
            </div>
          </div>
        </section>
      </div>
      <Dialog
        open={!!mode}
        onOpenChange={(v) => {
          if (!v) open(null)
        }}
        title={mode === 'reset' ? reset : out}
        closeLabel={en ? 'Close' : '关闭'}
        className="pi-modal"
      >
        {mode === 'reset' ? (
          <div>
            <p>
              {en
                ? 'Replace all frames with the original animation? You can undo this.'
                : '替换为最初的像素动画？可通过撤销恢复。'}
            </p>
            <Button
              onClick={() => {
                update(starter)
                open(null)
              }}
            >
              {reset}
            </Button>
          </div>
        ) : (
          <div>
            <p>
              {frames.length} {en ? 'frames' : '帧'} · {fps} FPS ·{' '}
              {en ? 'Transparent background' : '透明背景'}
            </p>
            <Button variant="solid" onClick={() => download(true)}>
              <Clapperboard size={17} />
              {en ? 'Animated SVG' : '动画 SVG'}
            </Button>
            <Button variant="secondary" onClick={() => download(false)}>
              <FileImage size={17} />
              {en ? 'PNG sprite sheet' : 'PNG 精灵图'}
            </Button>
          </div>
        )}
      </Dialog>
    </div>
  )
}
