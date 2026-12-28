import { useCopy } from './copy'
import { useState, useRef, useEffect, useLayoutEffect, type CSSProperties } from 'react'
import {
  ActionMenu,
  Button,
  ImageCompare,
  RangeSlider,
  Segmented,
  Slider,
  Spinner,
  Tooltip,
} from 'luma-kit-react'
import {
  Aperture,
  Undo2,
  Redo2,
  RotateCcw,
  Download,
  Plus,
  Columns2,
  Image as PhotoIcon,
  ChevronDown,
  SlidersHorizontal,
  FileImage,
  Check,
  ImagePlus,
} from 'lucide-react'
import { sceneImage } from '../asset'
import { useNotice } from '../shared'
import {
  develop,
  controls,
  looks,
  neutral,
  initialGrade,
  edit,
  eq,
  readImage,
  paint,
  savePhoto,
  histogram,
  type Photo,
  type Grade,
  type GradeHistory,
  type Edit,
} from './develop'
import './studio.css'

const scenery = [
  { id: 'lofoten', title: '峡湾小屋' },
  { id: 'alpenglow', title: '雪山晨曦' },
  { id: 'coast', title: '晴日海岸' },
  { id: 'aurora', title: '极光之夜' },
].map(({ id, title }) => ({ id, title, src: sceneImage(id) }))
type Scene = (typeof scenery)[number]
const colors = ['#ff8474', '#88f6b5', '#75aaff']
function useModes() {
  const copy = useCopy()
  return [
    {
      value: 'compare',
      label: (
        <>
          <Columns2 size={15} aria-hidden="true" />
          {copy('对比')}
        </>
      ),
    },
    {
      value: 'after',
      label: (
        <>
          <PhotoIcon size={15} aria-hidden="true" />
          {copy('效果')}
        </>
      ),
    },
  ]
}

function Swatch({ source, grade }: { source: ImageData; grade: Grade }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    if (ref.current) paint(ref.current, source, grade)
  }, [source, grade])
  return <canvas aria-hidden="true" ref={ref} />
}

function Board({
  photo,
  grade,
  title,
  mode,
}: {
  photo: Photo
  grade: Grade
  title: string
  mode: string
}) {
  const copy = useCopy()
  const original = useRef<HTMLCanvasElement>(null)
  const edited = useRef<HTMLCanvasElement>(null)
  const { width, height } = photo.original
  const ratio = width / height
  useLayoutEffect(() => {
    if (original.current) paint(original.current, photo.preview)
  }, [photo, mode])
  useLayoutEffect(() => {
    if (edited.current) paint(edited.current, photo.preview, grade)
  }, [photo, grade, mode])
  const result = <canvas aria-label={title + copy('调色效果')} role="img" ref={edited} />
  return (
    <div className="le-frame" style={{ '--le-ratio': ratio } as CSSProperties}>
      {mode === 'compare' ? (
        <ImageCompare
          labels={[copy('原图'), copy('效果')]}
          aspectRatio={ratio}
          label={title + copy('原图与调色效果对比')}
          defaultValue={43}
          before={<canvas ref={original} />}
          after={result}
        />
      ) : (
        result
      )}
    </div>
  )
}

function Histogram({ photo, grade }: { photo: Photo; grade: Grade }) {
  const copy = useCopy()
  const { thumbnail } = photo
  const changed = new Uint8ClampedArray(thumbnail.data.length)
  // A small render keeps the histogram responsive even while scrubbing a large image.
  develop(thumbnail.data, changed, thumbnail.width, grade)
  return (
    <svg
      aria-label={copy('红绿蓝通道直方图')}
      role="img"
      className="le-histogram"
      viewBox="0 0 268 60"
      preserveAspectRatio="none"
    >
      {histogram(changed).map((d, i) => (
        <path key={i} d={d} fill={colors[i]} opacity=".51" />
      ))}
    </svg>
  )
}

export default function Studio() {
  const copy = useCopy()
  const modes = useModes()
  const title = (item: Scene) => (item.id === 'local' ? item.title : copy(item.title))
  const [local, assign] = useState<Scene>()
  const [scene, select] = useState(scenery[0])
  const [loaded, load] = useState<{ id: string; photo: Photo }>()
  const [failure, fail] = useState('')
  const [exporting, busy] = useState(false)
  const [mode, view] = useState('compare')
  const [sessions, update] = useState<Record<string, GradeHistory>>({})
  const [uploading, wait] = useState(false)
  const current = sessions[scene.id] ?? initialGrade
  const grade = current.list[current.at]
  const photo = scene.id === loaded?.id ? loaded.photo : undefined
  const notify = useNotice()
  const input = useRef<HTMLInputElement>(null)
  const gesture = useRef(0)
  const mounted = useRef(false)
  const history = (action: Edit) =>
    update((all) => ({ ...all, [scene.id]: edit(all[scene.id] ?? initialGrade, action) }))
  const drag = (patch: Partial<Grade>) => history({ patch, batch: gesture.current })
  const reset = () => history({ patch: neutral })

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])
  useEffect(
    () => () => {
      if (local) URL.revokeObjectURL(local.src)
    },
    [local],
  )
  useEffect(() => {
    let live = true
    fail('')
    if (scene.id !== loaded?.id)
      void readImage(scene.src)
        .then((photo) => {
          if (live) load({ id: scene.id, photo })
        })
        .catch(() => {
          if (live) fail('无法读取照片，请换一张重试。')
        })
    return () => {
      live = false
    }
  }, [scene, loaded?.id])
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        document.querySelector('dialog[open]') ||
        (!e.ctrlKey && !e.metaKey) ||
        e.key.toLowerCase() !== 'z'
      )
        return
      e.preventDefault()
      update((all) => ({
        ...all,
        [scene.id]: edit(all[scene.id] ?? initialGrade, e.shiftKey ? 'redo' : 'undo'),
      }))
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [scene.id])

  async function upload(file?: File) {
    if (!file || uploading) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 16 * 1024 * 1024) {
      notify(copy('请选择 16 MB 以内的 JPG、PNG 或 WebP 照片'))
      return
    }
    const src = URL.createObjectURL(file)
    wait(true)
    try {
      const photo = await readImage(src)
      if (!mounted.current) {
        URL.revokeObjectURL(src)
        return
      }
      const next = {
        id: 'local',
        title: file.name.replace(/\.[^./]+$/, '').slice(0, 54) || copy('我的照片'),
        src,
      }
      assign(next)
      select(next)
      load({ id: next.id, photo })
      fail('')
      update((all) => ({ ...all, local: initialGrade }))
    } catch (e) {
      URL.revokeObjectURL(src)
      notify(
        e instanceof Error && e.message.startsWith('请选择')
          ? copy(e.message)
          : copy('照片损坏或格式不支持，请换一张重试'),
      )
    } finally {
      wait(false)
    }
  }
  async function download(format: string) {
    if (!photo || exporting) return
    busy(true)
    try {
      await savePhoto(photo, grade, scene.id === 'local' ? 'photo' : scene.id, format)
      notify(
        copy('已导出 ') +
          format.toUpperCase() +
          ' · ' +
          photo.original.width +
          ' × ' +
          photo.original.height,
      )
    } catch {
      notify(copy('导出失败，请重试'))
    } finally {
      busy(false)
    }
  }
  const scenes = local ? [...scenery, local] : scenery
  return (
    <div className="le-app">
      <header className="le-header">
        <h1>
          <Aperture size={26} />
          Lenso
        </h1>
        <div className="le-history">
          <Tooltip content={copy('撤销 ⌘Z')} side="bottom">
            <button aria-label={copy('撤销')} disabled={!current.at} onClick={() => history('undo')}>
              <Undo2 size={19} />
            </button>
          </Tooltip>
          <Tooltip content={copy('重做 ⇧⌘Z')} side="bottom">
            <button
              aria-label={copy('重做')}
              disabled={current.at === current.list.length - 1}
              onClick={() => history('redo')}
            >
              <Redo2 size={19} />
            </button>
          </Tooltip>
        </div>
        <div className="le-exports">
          <input
            hidden
            type="file"
            accept="image/jpeg,image/png,image/webp"
            ref={input}
            onChange={(e) => {
              void upload(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          <Button
            variant="ghost"
            pill
            aria-label={copy('导入照片，选择本地文件')}
            className="le-import"
            disabled={uploading}
            onClick={() => input.current?.click()}
          >
            <ImagePlus size={17} />
            {copy('导入照片')}
          </Button>
          <ActionMenu
            label={exporting ? copy('导出中') : copy('导出照片')}
            trigger={
              <>
                <Download size={16} />
                {exporting ? copy('导出中') : copy('导出')}
                <ChevronDown size={14} />
              </>
            }
            items={[
              { label: copy('JPEG · 照片'), value: 'jpg', icon: <FileImage size={17} /> },
              { label: copy('PNG · 无损'), value: 'png', icon: <FileImage size={17} /> },
            ]}
            disabled={exporting || !photo}
            onSelect={download}
          />
        </div>
      </header>
      <div className="le-workroom">
        <section className="le-work" aria-label={copy('照片工作区')}>
          <div className="le-caption">
            <div>
              <strong title={title(scene)}>{title(scene)}</strong>
              <small>{photo && photo.original.width + ' × ' + photo.original.height}</small>
            </div>
            <Segmented
              size="sm"
              label={copy('显示模式')}
              options={modes}
              value={mode}
              onValueChange={view}
            />
          </div>
          <div className="le-stage">
            {photo ? (
              <Board key={scene.src} title={title(scene)} grade={grade} photo={photo} mode={mode} />
            ) : failure ? (
              <p role="alert">{copy(failure)}</p>
            ) : (
              <Spinner label={copy('读取照片')} />
            )}
          </div>
          <div className="le-tray" role="group" aria-label={copy('选择照片')}>
            {scenes.map((item) => (
              <button
                key={item.id}
                title={title(item)}
                aria-pressed={scene.id === item.id}
                aria-label={title(item)}
                onClick={() => select(item)}
              >
                <img src={item.src} alt="" />
              </button>
            ))}
            <button
              disabled={uploading}
              title={copy('本地导入，不上传照片')}
              aria-label={copy('选择本地文件')}
              className="le-add"
              onClick={() => input.current?.click()}
            >
              <Plus size={19} />
            </button>
          </div>
        </section>
        <section className="le-inspect" aria-label={copy('调色参数')}>
          <div className="le-panel-head">
            <h2>
              <SlidersHorizontal size={17} />
              {copy('调整')}
            </h2>
            <button onClick={reset} disabled={eq(grade, neutral)}>
              <RotateCcw size={14} />
              {copy('重置')}
            </button>
          </div>
          {photo && <Histogram photo={photo} grade={grade} />}
          <h3>{copy('预设')}</h3>
          <div className="le-looks">
            {looks.map((look) => (
              <button
                key={look.label}
                aria-pressed={eq(grade, look.grade)}
                onClick={() => history({ patch: look.grade })}
              >
                <span>
                  {photo && <Swatch grade={look.grade} source={photo.thumbnail} />}
                  <Check size={15} />
                </span>
                {copy(look.label)}
              </button>
            ))}
          </div>
          <div
            className="le-adjust"
            onPointerDownCapture={() => {
              gesture.current++
            }}
            onKeyDownCapture={(e) => {
              if (!e.repeat) gesture.current++
            }}
          >
            {controls.map(({ label, key, min, max }) => (
              <div key={key}>
                <div className="le-param">
                  <span>{copy(label)}</span>
                  <button
                    title={copy('恢复默认值')}
                    aria-label={
                      copy('重置') +
                      (copy.en ? ' ' : '') +
                      copy(label) +
                      ' ' +
                      (grade[key] > 0 ? '+' : '') +
                      grade[key]
                    }
                    onClick={() => history({ patch: { [key]: 0 } })}
                  >
                    {grade[key] > 0 ? '+' : ''}
                    {grade[key]}
                  </button>
                </div>
                <Slider
                  aria-label={copy(label)}
                  min={min}
                  max={max}
                  value={grade[key]}
                  onValueChange={(n) => drag({ [key]: n })}
                />
              </div>
            ))}
            <div>
              <div className="le-param">
                <span>{copy('色阶')}</span>
                <button
                  title={copy('恢复默认值')}
                  aria-label={copy('重置色阶 ') + grade.levels.join(' – ')}
                  onClick={() => history({ patch: { levels: neutral.levels } })}
                >
                  {grade.levels.join(' – ')}
                </button>
              </div>
              <RangeSlider
                label={copy('色阶')}
                labels={[copy('黑场'), copy('白场')]}
                value={grade.levels}
                max={255}
                onValueChange={(levels) => {
                  if (levels[1] > levels[0]) drag({ levels })
                }}
              />
            </div>
          </div>
          <p>{copy('仅在本机处理 · 导出长边上限 2560 px')}</p>
        </section>
      </div>
    </div>
  )
}
