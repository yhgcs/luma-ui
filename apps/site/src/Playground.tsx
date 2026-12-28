import { useT } from './i18n'
import { useContext, useState } from 'react'
import { CodeXml, Eye, Moon, RotateCcw, Sun, SlidersHorizontal } from 'lucide-react'
import { Input, Select, Slider, Switch } from 'luma-kit-react'
import { Example, exampleCode } from './Example'
import { controls, defaults, type Setting } from './controls'
import type { ComponentName } from './catalog'
import { Code, Theme, CopyButton } from './shared'
import { overrides, previewLink } from './presets'

function Control({
  setting,
  value,
  set,
}: {
  setting: Setting
  value: Setting['initial']
  set: (value: Setting['initial']) => void
}) {
  const t = useT()
  const { options, min, max } = setting
  const label = t(setting.label)
  if (typeof value === 'boolean') return <Switch label={label} checked={value} onCheckedChange={set} />
  if (typeof value === 'number')
    return (
      <div className="control-slider">
        <div>
          <span>{label}</span>
          <output>{value}</output>
        </div>
        <Slider aria-label={label} min={min} max={max} value={value} onValueChange={set} />
      </div>
    )
  return options ? (
    <Select
      size="sm"
      aria-label={label}
      label={label}
      options={options.map((o) => ({ ...o, label: t(o.label) }))}
      value={value}
      onChange={(e) => set(e.target.value)}
    />
  ) : (
    <Input size="sm" label={label} value={value} maxLength={50} onChange={(e) => set(e.target.value)} />
  )
}

export function Playground({ name, query = '' }: { name: ComponentName; query?: string }) {
  const t = useT()
  const { dark } = useContext(Theme)
  const [initial] = useState(() => overrides(name, query))
  const [edits, setEdits] = useState(initial.settings)
  const initialValues = defaults(name, t.en)
  const settings = { ...initialValues, ...edits }
  const [revision, reset] = useState(0)
  const [override, setOverride] = useState(initial.dark)
  const [code, setCode] = useState(false)
  const previewDark = override ?? dark
  const validated = Object.fromEntries(
    Object.entries(settings).map(([k, v]) => [
      k,
      typeof v === 'string' && !v.trim() ? initialValues[k] : v,
    ]),
  )
  const source = exampleCode(name, validated, t.en)
  function restore() {
    setEdits({})
    setOverride(undefined)
    reset((count) => count + 1)
  }
  return (
    <section className="playground" aria-label={name + t(' 交互实验室')}>
      <div className="lab-column">
        <div className="lab-tools">
          <div className="view-toggle">
            <button type="button" onClick={() => setCode(false)} aria-pressed={!code}>
              <Eye size={16} />
              {t('预览')}
            </button>
            <button type="button" onClick={() => setCode(true)} aria-pressed={code}>
              <CodeXml size={16} />
              {t('代码')}
            </button>
          </div>
          <div className="preview-tools">
            {!code && (
              <button
                className="icon-btn"
                type="button"
                title={t('切换预览外观')}
                aria-label={t('切换预览外观')}
                onClick={() => setOverride(!previewDark)}
              >
                {previewDark ? <Sun size={17} /> : <Moon size={17} />}
              </button>
            )}
            <CopyButton
              compact
              link
              code={previewLink(location.href, name, validated, previewDark, t.en)}
              label={t('复制预览链接')}
            />
            <CopyButton compact code={source} />
          </div>
        </div>
        <div
          className={'sample-area sample-' + name}
          data-luma-theme={previewDark ? 'dark' : 'light'}
          hidden={code}
        >
          <Example name={name} revision={revision} settings={validated} />
        </div>
        {code && <Code title={name + '.tsx'} code={source} />}
      </div>
      <aside className="inspector" aria-label={t('调整参数')}>
        <div className="inspector-header">
          <strong>
            <SlidersHorizontal size={16} />
            {t('参数')}
          </strong>
          <button type="button" onClick={restore}>
            <RotateCcw size={14} />
            {t('重置')}
          </button>
        </div>
        <div className="inspector-body">
          {Object.entries(controls[name]).map(([k, setting]) => (
            <Control
              key={k}
              setting={setting}
              value={settings[k]}
              set={(next) => setEdits((old) => ({ ...old, [k]: next }))}
            />
          ))}
        </div>
      </aside>
    </section>
  )
}
