import { useState } from 'react'
import {
  Button,
  ColorWheel,
  CoverFlow,
  Dialog,
  Input,
  LevelFader,
  PowerButton,
  XYPad,
} from 'luma-kit-react'
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  SunMedium,
  RotateCcw,
  Plus,
  Ellipsis,
  Palette,
} from 'lucide-react'
import { useEnglish, useNotice } from '../shared'
import { useSaved } from './storage'
import { Lamp, tint, type Light } from './Lamp'
import './halo.css'

type Scene = Light & { name: string; id: string }
const presets: Scene[] = [
  { id: 'glacier', name: '冰川', tone: [197, 91], level: 71, aim: [27, 20] },
  { id: 'iris', name: '鸢尾', tone: [259, 96], level: 88, aim: [69, 55] },
  { id: 'amber', name: '琥珀余晖', tone: [29, 98], level: 87, aim: [43, 46] },
  { id: 'rose', name: '落日玫瑰', tone: [345, 96], level: 92, aim: [72, 25] },
  { id: 'spruce', name: '云杉', tone: [158, 76], level: 78, aim: [42, 56] },
]
const english = ['Glacier', 'Iris', 'Afterglow', 'Sunset rose', 'Spruce']
const validPair = (pair: unknown, max = 100) =>
  Array.isArray(pair) &&
  pair.length === 2 &&
  pair.every((v, i) => Number.isFinite(v) && v >= 0 && v <= (i ? 100 : max))
function validScenes(value: unknown): value is Scene[] {
  return (
    Array.isArray(value) &&
    value.length <= 24 &&
    new Set(value.map((v) => v?.id)).size === value.length &&
    value.every(
      (s) =>
        s &&
        typeof s.id === 'string' &&
        s.id.startsWith('user-') &&
        typeof s.name === 'string' &&
        s.name.trim() &&
        s.name.length <= 32 &&
        validPair(s.tone, 359) &&
        validPair(s.aim) &&
        Number.isFinite(s.level) &&
        s.level >= 0 &&
        s.level <= 100,
    )
  )
}

export default function Halo() {
  const en = useEnglish(),
    notify = useNotice()
  const [library, save] = useSaved<Scene[]>('halo-scenes', [], validScenes)
  const scenes = [...presets, ...library]
  const [at, slot] = useState(2)
  const [light, adjust] = useState<Light>(presets[2])
  const [on, power] = useState(true)
  const [mode, dialog] = useState<'new' | 'manage' | 'remove'>()
  const [name, rename] = useState('')
  const label = (i: number) => (en && i < presets.length ? english[i] : scenes[i].name)
  const changed = light !== scenes[at]
  const tone = tint(light, 69)
  const close = en ? 'Close' : '关闭'
  const cancel = en ? 'Cancel' : '取消'
  function choose(index: number) {
    slot(index)
    adjust(scenes[index])
    power(true)
  }
  function reset() {
    choose(at)
    notify(en ? 'Scene restored' : '已恢复当前场景')
  }
  function edit(update: Partial<Light>) {
    adjust({ ...light, ...update })
    if (!on) power(true)
  }
  function store() {
    if (!name.trim()) return
    const data: Scene = {
      ...light,
      name: name.trim(),
      id: mode === 'new' ? 'user-' + Date.now() : scenes[at].id,
    }
    if (mode === 'new') {
      if (library.length >= 24) return
      save([...library, data])
      slot(scenes.length)
    } else save(library.map((s) => (s.id === data.id ? data : s)))
    adjust(data)
    power(true)
    dialog(undefined)
    notify(en ? 'Scene saved' : '场景已保存')
  }
  const remove = () => {
    save(library.filter((s) => s.id !== scenes[at].id))
    choose(2)
    dialog(undefined)
    notify(en ? 'Scene removed' : '已删除场景')
  }
  const aim = en ? 'Light position' : '光照位置'
  const level = en ? 'Intensity' : '亮度'
  const color = en ? 'Color' : '色彩'
  const title = en ? 'Scenes' : '灯光场景'
  const add = en ? 'Save as scene' : '存为新场景'
  const manage = en ? 'Edit scene' : '编辑场景'
  return (
    <div className="ha-app">
      <div className="ha-inner">
        <section className="ha-room" aria-label={en ? 'Lamp simulator' : '灯光模拟器'}>
          <div className="ha-scene" data-live={on}>
            <Lamp light={light} on={on && light.level > 0} />
          </div>
          <header>
            <h1>
              <i aria-hidden="true" />
              Halo
            </h1>
            <span>{en ? 'Light simulator' : '灯光模拟器'}</span>
          </header>
          <div className="ha-caption">
            <div>
              <div className="ha-sequence">
                <b>{String(at + 1).padStart(2, '0')}</b>
                <i />
                {String(scenes.length).padStart(2, '0')}
                {changed && <span>{en ? 'Edited' : '已调整'}</span>}
              </div>
              <h2 key={at} aria-live="polite">
                {label(at)}
              </h2>
            </div>
            <div className="ha-actions">
              {at >= presets.length && (
                <button
                  onClick={() => {
                    rename(label(at))
                    dialog('manage')
                  }}
                  aria-label={manage}
                >
                  <Ellipsis size={20} />
                </button>
              )}
              <button
                aria-label={en ? 'Previous scene' : '上一个场景'}
                onClick={() => choose((at + scenes.length - 1) % scenes.length)}
              >
                <ChevronLeft size={21} />
              </button>
              <button
                aria-label={en ? 'Next scene' : '下一个场景'}
                onClick={() => choose((at + 1) % scenes.length)}
              >
                <ChevronRight size={21} />
              </button>
            </div>
          </div>
        </section>
        <section className="ha-panel" aria-label={en ? 'Light controls' : '灯光控制'}>
          <header>
            <div>
              <h2>{en ? 'Table lamp' : '桌面台灯'}</h2>
              <span>
                <i style={{ background: on ? tone : '#88878c', color: on ? tone : 'transparent' }} />
                {on ? (en ? 'On' : '已开启') : en ? 'Off' : '已关闭'}
              </span>
            </div>
            <PowerButton
              label={en ? 'Lamp power' : '台灯电源'}
              pressed={on}
              onPressedChange={power}
              color={tone}
              size={58}
            />
          </header>
          <div className="ha-controls">
            <div className="ha-mix">
              <div>
                <h3>
                  <Palette size={16} />
                  {color}
                </h3>
                <ColorWheel
                  label={color}
                  size={172}
                  labels={en ? ['Hue', 'Saturation'] : ['色相', '饱和度']}
                  lightness={54}
                  value={light.tone}
                  onValueChange={(tone) => edit({ tone })}
                />
              </div>
              <div>
                <h3>
                  <SunMedium size={16} />
                  {level}
                </h3>
                <LevelFader
                  label={level}
                  formatValue={(v) => v + '%'}
                  height={141}
                  segments={25}
                  color={tone}
                  value={light.level}
                  onValueChange={(level) => edit({ level })}
                />
              </div>
            </div>
            <div className="ha-aim">
              <h3>
                <Crosshair size={16} />
                {aim}
                <span>
                  X {light.aim[0]}　Y {light.aim[1]}
                </span>
              </h3>
              <XYPad
                label={aim}
                labels={en ? ['Horizontal', 'Vertical'] : ['水平位置', '垂直位置']}
                height={102}
                grid={12}
                color={tone}
                value={light.aim}
                onValueChange={(aim) => edit({ aim })}
              />
            </div>
          </div>
          <div className="ha-scenes">
            <h3>
              {title}
              <span>{label(at)}</span>
            </h3>
            <CoverFlow
              label={title}
              index={at}
              onIndexChange={choose}
              size={78}
              items={scenes.map((s, i) => ({
                id: s.id,
                label: label(i),
                content: <Lamp light={s} small />,
              }))}
            />
          </div>
          <footer>
            <button
              className="ha-reset"
              aria-label={en ? 'Restore scene' : '恢复场景'}
              title={en ? 'Restore scene' : '恢复场景'}
              onClick={reset}
            >
              <RotateCcw size={17} />
            </button>
            <Button
              variant="solid"
              pill
              onClick={() => {
                rename('')
                dialog('new')
              }}
            >
              <Plus size={17} />
              {add}
            </Button>
          </footer>
        </section>
      </div>
      <Dialog
        closeLabel={close}
        open={!!mode}
        onOpenChange={(open) => {
          if (!open) dialog(undefined)
        }}
        title={
          mode === 'remove'
            ? en
              ? 'Delete this scene?'
              : '删除这个场景？'
            : mode === 'new'
              ? add
              : manage
        }
        description={
          mode === 'remove'
            ? label(at)
            : mode === 'new' && library.length >= 24
              ? en
                ? 'You have 24 scenes. Remove a custom scene to make room.'
                : '已保存 24 个场景，请先删除一个自定义场景。'
              : en
                ? 'Saved in this browser, including color, intensity and position.'
                : '色彩、亮度和光照位置将保存在当前浏览器中。'
        }
      >
        {mode === 'remove' ? (
          <div className="ha-form-row">
            <Button variant="secondary" onClick={() => dialog('manage')}>
              {cancel}
            </Button>
            <Button variant="danger" onClick={remove}>
              {en ? 'Delete' : '确认删除'}
            </Button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              store()
            }}
          >
            <Input
              autoFocus
              label={en ? 'Scene name' : '场景名称'}
              maxLength={32}
              value={name}
              onChange={(e) => rename(e.target.value)}
            />
            <div className="ha-form-row">
              {mode === 'manage' && (
                <Button variant="ghost" onClick={() => dialog('remove')}>
                  {en ? 'Delete' : '删除'}
                </Button>
              )}
              <Button variant="secondary" onClick={() => dialog(undefined)}>
                {cancel}
              </Button>
              <Button
                variant="solid"
                type="submit"
                disabled={!name.trim() || (mode === 'new' && library.length >= 24)}
              >
                {en ? 'Save' : '保存'}
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  )
}
