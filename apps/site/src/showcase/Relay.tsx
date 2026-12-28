import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Workflow,
  FileInput,
  FileOutput,
  ArrowDownAZ,
  ArrowDownUp,
  CaseUpper,
  CaseLower,
  Scissors,
  CopyMinus,
  ListOrdered,
  RotateCcw,
  PanelLeft,
  PenLine,
  Plus,
  Play,
  Pause,
  Square,
  ArrowUp,
  ArrowDown,
  Trash2,
  Download,
  Scan,
  ChevronRight,
} from 'lucide-react'
import { FlowCanvas, SplitPane, TreeView, LogStream, Button, Dialog, Select } from 'luma-kit-react'
import { useEnglish, useNotice } from '../shared'
import { useSaved } from './storage'
import {
  arrange,
  names,
  hints,
  operations,
  preset,
  validSteps,
  runPipeline,
  sample,
  type Kind,
  type Process,
} from './pipeline'
import './relay.css'

const icons = {
  input: FileInput,
  output: FileOutput,
  sort: ArrowDownAZ,
  trim: Scissors,
  unique: CopyMinus,
  lower: CaseLower,
  upper: CaseUpper,
  number: ListOrdered,
  reverse: ArrowDownUp,
}
const icon = (id: Kind, small = false) => {
  const Icon = icons[id]
  return (
    <span className="ry-glyph" data-id={id} data-small={small}>
      <Icon size={small ? 16 : 18} />
    </span>
  )
}
type Placement = Partial<Record<Kind, { x: number; y: number }>>
type Playback = { index: number; status: 'running' | 'paused' | 'done' | 'stopped' }

export default function Relay() {
  const en = useEnglish(),
    l = Number(en),
    notify = useNotice()
  const [steps, replace] = useSaved<Process[]>('relay:steps', preset, validSteps)
  const [input, edit] = useState(sample)
  const [layout, place] = useState<Placement>({})
  const [selection, select] = useState<Kind>(steps[0] ?? 'input')
  const [chosen, choose] = useState<Process | null>(null)
  const [progress, set] = useState<Playback | null>(null)
  const [drawer, show] = useState(false)
  const [small, narrow] = useState(false)
  const board = useRef<HTMLDivElement>(null),
    inspector = useRef<HTMLElement>(null)
  const history = useMemo(() => runPipeline(input, steps), [input, steps])
  const stage = history.find((h) => h.kind === selection) ?? history[0]
  const current = stage.kind
  const index = steps.indexOf(current as Process)
  const on = progress?.status === 'running',
    paused = progress?.status === 'paused',
    busy = on || paused
  const done = progress?.status === 'done',
    stopped = progress?.status === 'stopped'
  const count = (n: number) => (en ? (n === 1 ? '1 line' : n + ' lines') : n + ' 行')
  const available = operations.filter((k) => !steps.includes(k))
  const output = history.at(-1)!.rows
  const working = en ? 'Text workflow' : '文本工作流',
    add = en ? 'Add step' : '添加步骤',
    arrangeTitle = en ? 'Arrange nodes' : '排列节点'
  const source = en ? 'Input text' : '输入文本'
  const name = (k: Kind) => names[k][l]
  const labels = en
    ? {
        pause: 'Pause scrolling',
        resume: 'Follow latest',
        info: 'Info',
        success: 'Done',
        warning: 'Warn',
        error: 'Error',
      }
    : {
        pause: '暂停跟随',
        resume: '跟随最新',
        info: '信息',
        success: '完成',
        warning: '提示',
        error: '错误',
      }
  useEffect(() => {
    const el = board.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const watch = new ResizeObserver(() => narrow(el.clientWidth < (history.length === 7 ? 655 : 536)))
    watch.observe(el)
    return () => watch.disconnect()
  }, [history.length])
  useEffect(() => {
    place({})
  }, [small])
  useEffect(() => {
    if (!progress || progress.status !== 'running') return
    const next = progress.index + 1
    const id = setTimeout(() => {
      select(history[next].kind)
      set({ index: next, status: next === history.length - 1 ? 'done' : 'running' })
    }, 650)
    return () => clearTimeout(id)
  }, [progress, history])
  function run() {
    if (busy) {
      set({ ...progress!, status: on ? 'paused' : 'running' })
      return
    }
    set({ index: 0, status: 'running' })
    select('input')
  }
  function update(next: Process[], id: Kind) {
    replace(next)
    select(id)
    place({})
    set(null)
  }
  function move(delta: number) {
    const next = [...steps]
    const to = index + delta
    if (index < 0 || to < 0 || to >= steps.length) return
    ;[next[index], next[to]] = [next[to], next[index]]
    update(next, current)
  }
  function download() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([output.join('\n')], { type: 'text/plain;charset=utf-8' }))
    a.download = 'relay.txt'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1500)
    notify(en ? 'Text exported' : '文本已导出')
  }
  const nodes = history.map(({ kind, rows }, i) => ({
    id: kind,
    label: name(kind),
    detail: count(rows.length),
    icon: icon(kind),
    ...(layout[kind] ?? arrange(i, history.length, small)),
  }))
  const logs = history.slice(0, (progress?.index ?? -1) + 1).map(({ kind, rows }, i) => ({
    id: kind,
    level: 'success' as const,
    time: String(i).padStart(2, '0'),
    message: name(kind) + ' · ' + count(rows.length),
  }))
  const state = done
    ? en
      ? 'Complete'
      : '已完成'
    : on
      ? en
        ? 'Running'
        : '运行中'
      : paused
        ? en
          ? 'Paused'
          : '暂停中'
        : stopped
          ? en
            ? 'Stopped'
            : '已停止'
          : en
            ? 'Ready'
            : '就绪'
  const reset = en ? 'Reset example' : '重置案例'
  const prev = en ? 'Move up' : '上移',
    next = en ? 'Move down' : '下移',
    remove = en ? 'Remove step' : '删除步骤'
  const exportTitle = en ? 'Export TXT' : '导出 TXT'
  const pipeline = en ? 'Pipeline' : '处理流程'
  const treeItem = (id: Kind) => ({ id, label: name(id), icon: icon(id, true) })
  const tree = (
    <TreeView
      label={pipeline}
      items={[
        treeItem('input'),
        ...(steps.length
          ? [
              {
                id: 'process',
                label: en ? 'Steps' : '处理步骤',
                icon: <Workflow size={16} />,
                children: steps.map(treeItem),
              },
            ]
          : []),
        treeItem('output'),
      ]}
      defaultExpanded={['process']}
      value={current}
      onValueChange={(id) => {
        select(id as Kind)
        show(false)
      }}
    />
  )
  const messages = (
    <LogStream
      label={en ? 'Run log' : '运行日志'}
      labels={labels}
      height={135}
      entries={[
        ...logs,
        ...(done
          ? []
          : [
              {
                id: 'state',
                level: stopped || paused ? ('warning' as const) : ('info' as const),
                message: progress ? state : en ? 'Ready to run locally.' : '准备就绪，在本机运行。',
              },
            ]),
      ]}
    />
  )
  const preview = (
    <div className="ry-table">
      <header>
        {current === 'output' && done ? (en ? 'Output' : '输出') : en ? 'Preview' : '预览'}{' '}
        <ChevronRight size={13} />
        {name(current)}
        <span>{count(stage.rows.length)}</span>
      </header>
      <div tabIndex={0} role="region" aria-label={en ? 'Step output' : '步骤结果'}>
        {stage.rows.slice(0, 300).map((line, i) => (
          <div key={i}>
            <span>{i + 1}</span>
            <code>{line || ' '}</code>
          </div>
        ))}
        {stage.rows.length > 300 && (
          <small>{en ? 'Preview limited to 300 lines.' : '预览前 300 行。'}</small>
        )}
        {!stage.rows.length && <small>{en ? 'No lines' : '暂无内容'}</small>}
      </div>
    </div>
  )
  const layers = en ? 'Show pipeline' : '查看流程'
  const editor = (
    <section
      className="ry-inspector"
      ref={inspector}
      tabIndex={-1}
      aria-label={en ? 'Step editor' : '步骤编辑'}
    >
      <div className="ry-selected">
        {icon(current)}
        <h2>{name(current)}</h2>
        {index >= 0 && (
          <div>
            <button
              title={prev}
              aria-label={prev}
              onClick={() => move(-1)}
              disabled={busy || index === 0}
            >
              <ArrowUp size={15} />
            </button>
            <button
              title={next}
              aria-label={next}
              onClick={() => move(1)}
              disabled={busy || index === steps.length - 1}
            >
              <ArrowDown size={15} />
            </button>
            <button
              title={remove}
              aria-label={remove}
              onClick={() =>
                update(
                  steps.filter((k) => k !== current),
                  'input',
                )
              }
              disabled={busy}
            >
              <Trash2 size={15} />
            </button>
          </div>
        )}
      </div>
      <p>{hints[current][l]}</p>
      {index >= 0 && (
        <div className="ry-stat">
          <b>{history[index].rows.length}</b>
          <ChevronRight size={16} />
          <b>{stage.rows.length}</b>
          {en ? 'lines' : '行'}
        </div>
      )}
      <label>
        {source}
        <span>{count(history[0].rows.length)}</span>
        <textarea
          spellCheck={false}
          aria-label={source}
          disabled={busy}
          rows={10}
          maxLength={16000}
          value={input}
          onChange={(e) => {
            edit(e.target.value)
            set(null)
            select('input')
          }}
        />
      </label>
      <div className="ry-out">
        <span>{name('output')}</span>
        <strong>{count(output.length)}</strong>
      </div>
      <Button variant="secondary" disabled={busy || !output.length} onClick={download}>
        <Download size={16} />
        {exportTitle}
      </Button>
      <button
        type="button"
        className="ry-jump"
        onClick={() => {
          board.current?.scrollIntoView({ block: 'start' })
          board.current
            ?.querySelector<HTMLButtonElement>('.lu-node[aria-pressed="true"]')
            ?.focus({ preventScroll: true })
        }}
      >
        <ArrowUp size={14} />
        {en ? 'Back to flow' : '返回流程'}
      </button>
    </section>
  )
  return (
    <div className="ry-app">
      <header>
        <h1>
          <i>
            <Workflow size={22} />
          </i>{' '}
          Relay
        </h1>
        <span>/</span>
        <strong>{working}</strong>
        <div className="ry-toolbar">
          <button
            type="button"
            aria-label={reset}
            title={reset}
            disabled={busy}
            onClick={() => {
              update(preset, 'trim')
              edit(sample)
              notify(en ? 'Example reset' : '已恢复默认案例')
            }}
          >
            <RotateCcw size={16} />
          </button>
          {busy && (
            <button
              aria-label={en ? 'Stop' : '停止'}
              onClick={() => set({ ...progress!, status: 'stopped' })}
            >
              <Square size={15} />
            </button>
          )}
          <Button disabled={!input} onClick={run}>
            {on ? <Pause size={15} /> : <Play size={15} fill="currentColor" />}
            {on
              ? en
                ? 'Pause'
                : '暂停'
              : paused
                ? en
                  ? 'Resume'
                  : '继续'
                : en
                  ? 'Run flow'
                  : '运行流程'}
          </Button>
        </div>
      </header>
      <div className="ry-workbench">
        <aside>
          <h2>{pipeline}</h2>
          {tree}
          <div>
            <span />
            <small>{en ? 'Local processing' : '本地处理'}</small>
          </div>
        </aside>
        <div className="ry-main">
          <section className="ry-board" ref={board}>
            <div className="ry-tools">
              <button
                className="ry-show"
                type="button"
                title={layers}
                aria-label={layers}
                onClick={() => show(true)}
              >
                <PanelLeft size={17} />
              </button>
              <span role="status" data-state={progress?.status}>
                <i />
                {state}
              </span>
              <button
                title={arrangeTitle}
                aria-label={arrangeTitle}
                type="button"
                onClick={() => place({})}
              >
                <Scan size={17} />
              </button>
              <Button
                variant="secondary"
                size="sm"
                disabled={busy || steps.length >= 5}
                onClick={() => choose(available[0])}
              >
                <Plus size={15} />
                {add}
              </Button>
            </div>
            <FlowCanvas
              label={working}
              value={current}
              onValueChange={(id) => select(id as Kind)}
              nodes={nodes}
              snap={2}
              nodeWidth={small ? 128 : 134}
              height={small ? Math.max(225, Math.ceil(history.length / 2) * 106) : 345}
              onNodesChange={(next) =>
                place(Object.fromEntries(next.map(({ id, x, y }) => [id, { x, y }])))
              }
              edges={history.slice(1).map(({ kind }, i) => ({
                from: history[i].kind,
                to: kind,
                active: !progress || progress.index > i,
              }))}
              animated={!progress || on}
            />
            <div className="ry-foot">
              <div className="ry-rail">
                {history.map(({ kind }, i) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => select(kind)}
                    data-past={!!progress && progress.index >= i}
                    aria-pressed={current === kind}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button
                className="ry-jump"
                type="button"
                onClick={() => {
                  inspector.current?.focus({ preventScroll: true })
                  inspector.current?.scrollIntoView({ block: 'start' })
                }}
              >
                <PenLine size={14} />
                {en ? 'Edit' : '编辑'}
              </button>
            </div>
          </section>
          <div className="ry-bottom">
            {small ? (
              <>
                {preview}
                {messages}
              </>
            ) : (
              <SplitPane
                first={messages}
                second={preview}
                min={34}
                max={65}
                defaultValue={49}
                label={en ? 'Log width' : '日志宽度'}
              />
            )}
          </div>
        </div>
        {editor}
      </div>
      <Dialog
        open={chosen !== null || drawer}
        onOpenChange={(v) => {
          if (!v) {
            show(false)
            choose(null)
          }
        }}
        closeLabel={en ? 'Close' : '关闭'}
        title={drawer ? pipeline : add}
      >
        {drawer
          ? tree
          : chosen && (
              <div className="ry-dialog">
                <Select
                  label={en ? 'Operation' : '处理方式'}
                  value={chosen}
                  onChange={(e) => choose(e.target.value as Process)}
                >
                  {available.map((k) => (
                    <option value={k} key={k}>
                      {name(k)}
                    </option>
                  ))}
                </Select>
                <p>{hints[chosen][l]}</p>
                <Button
                  onClick={() => {
                    update([...steps, chosen], chosen)
                    choose(null)
                  }}
                >
                  {en ? 'Insert step' : '插入步骤'}
                </Button>
              </div>
            )}
      </Dialog>
    </div>
  )
}
