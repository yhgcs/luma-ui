import { useCopy } from './copy'
import { useEffect, useMemo, useState, type CSSProperties, type FormEvent } from 'react'
import {
  ActionMenu,
  ActivityRings,
  Button,
  Dialog,
  Heatmap,
  Input,
  RollingNumber,
  Segmented,
  Select,
  Sheet,
  Stepper,
  TrendChart,
} from 'luma-kit-react'
import {
  Activity,
  Bike,
  BicepsFlexed,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Ellipsis,
  Flame,
  Footprints,
  Goal,
  PersonStanding,
  Plus,
  Waves,
  Wind,
  Trash2,
  Pencil,
  CalendarDays,
  RotateCcw,
} from 'lucide-react'
import { useNotice } from '../shared'
import { useSaved } from './storage'
import {
  calendar,
  completion,
  dayKey,
  dayLabel as chineseDay,
  kinds,
  metrics,
  sampleLog,
  saveEntry,
  summarize,
  validLog,
  type Metric,
  type Workout,
} from './activity'
import './pulse.css'

const icons = { energy: Flame, minutes: Clock3, steps: Footprints }
const sportIcons = [Wind, Footprints, Bike, PersonStanding, BicepsFlexed, Waves]
function shortDate(date: Date) {
  return date.getMonth() + 1 + '/' + date.getDate()
}
function newEntry(day: string): Workout {
  return { day, id: '', minutes: 30, steps: 3600, energy: 230, note: '', kind: '户外跑步', sample: false }
}
export default function Pulse() {
  const copy = useCopy()
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(
      () =>
        setNow((date) => {
          const current = new Date()
          return dayKey(current) === dayKey(date) ? date : current
        }),
      30000,
    )
    return () => window.clearInterval(timer)
  }, [])
  const seed = useMemo(() => sampleLog(now), [now])
  const [book, store] = useSaved('pulse-v1', seed, validLog)
  const days = useMemo(() => calendar(now), [now])
  const series = useMemo(
    () => summarize(book.entries, days, book.samples),
    [book.entries, days, book.samples],
  )
  const last = series.length - 1
  const [selected, pick] = useState('')
  const position = series.findIndex((d) => d.day === selected)
  const at = position < 0 ? last : position
  const current = series[at]
  const [range, span] = useState('7')
  const [metric, select] = useState<Metric>('energy')
  const [goalOpen, openGoals] = useState(false)
  const [targets, adjust] = useState(book.goals)
  const [draft, edit] = useState(newEntry(current.day))
  const [formOpen, open] = useState(false)
  const [remove, ask] = useState<Workout>()
  const notify = useNotice()
  const start = Math.max(0, series.length - (Math.floor((last - at) / Number(range)) + 1) * Number(range))
  const trend = series.slice(start, start + Number(range))
  const axis = metrics.find((m) => m.key === metric)!
  const score = completion(current, book.goals)
  const rings = metrics.map(({ key, color, tint, label }) => ({
    label: copy(label),
    color,
    endColor: tint,
    value: current[key],
    max: book.goals[key],
  }))
  const dayLabel = (date: Date) =>
    copy.en ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : chineseDay(date)
  const weekday = (date: Date) =>
    copy.en
      ? date.toLocaleDateString('en-US', { weekday: 'short' })
      : '周' + '日一二三四五六'[date.getDay()]
  const dayName = copy.en
    ? weekday(current.date) + ', ' + dayLabel(current.date)
    : dayLabel(current.date) + ' ' + weekday(current.date)
  function changeDay(i: number) {
    if (i >= 0 && i <= last) pick(i === last ? '' : series[i].day)
  }
  function log(entry?: Workout) {
    edit(entry ?? newEntry(current.day))
    open(true)
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const entry: Workout = {
      ...draft,
      id: draft.id || 'log-' + Date.now(),
      day: String(form.get('day')),
      kind: String(form.get('kind')) as Workout['kind'],
      energy: Number(form.get('energy')),
      minutes: Number(form.get('minutes')),
      steps: Number(form.get('steps')),
      note: String(form.get('note')).trim(),
      sample: false,
    }
    const next = { ...book, entries: saveEntry(book.entries, entry) }
    if (!validLog(next) || !series.some((d) => d.day === entry.day)) return
    store(next)
    pick(entry.day === dayKey(now) ? '' : entry.day)
    open(false)
    notify(
      draft.id
        ? copy('训练记录已更新')
        : copy('已记录 ') + copy(entry.kind) + ' ' + entry.minutes + copy(' 分钟'),
    )
  }
  return (
    <div className="pu-app">
      <div className="pu-shell">
        <header className="pu-header">
          <div className="pu-brand">
            <span>
              <Activity size={23} />
            </span>
            Pulse
          </div>
          <div className="pu-buttons">
            <Button
              variant="ghost"
              className="pu-goals"
              onClick={() => {
                adjust(book.goals)
                openGoals(true)
              }}
              pill
              aria-label={copy('设置目标')}
            >
              <Goal size={18} />
              <span>{copy('设置目标')}</span>
            </Button>
            <Button pill onClick={() => log()}>
              <Plus size={18} />
              {copy('记录训练')}
            </Button>
          </div>
        </header>
        <div className="pu-overview">
          <div>
            <h1>{copy('活动概览')}</h1>
            <button
              aria-pressed={book.samples}
              onClick={() => store({ ...book, samples: !book.samples })}
            >
              {book.samples ? copy('隐藏示例数据') : copy('显示示例数据')}
            </button>
          </div>
          <div className="pu-date">
            {at !== last && (
              <button className="pu-today" onClick={() => changeDay(last)}>
                {copy('回到今天')}
              </button>
            )}
            <button aria-label={copy('前一天')} onClick={() => changeDay(at - 1)} disabled={!at}>
              <ChevronLeft size={18} />
            </button>
            <span>
              <CalendarDays size={16} />
              {at === last ? copy('今天 · ') : ''}
              {dayName}
            </span>
            <button aria-label={copy('后一天')} onClick={() => changeDay(at + 1)} disabled={at === last}>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
        <div className="pu-grid">
          <section className="pu-panel pu-progress">
            <div className="pu-heading">
              <h2>{copy('目标进度')}</h2>
              <button
                className="pu-edit"
                onClick={() => {
                  adjust(book.goals)
                  openGoals(true)
                }}
                aria-label={copy('编辑每日目标')}
              >
                <Pencil size={15} />
              </button>
            </div>
            <div className="pu-summary">
              <ActivityRings size={254} thickness={15} label={copy('活动目标')} rings={rings}>
                <div className="pu-average">
                  <b>
                    <RollingNumber value={score} />%
                  </b>
                  <small>{copy('完成度')}</small>
                </div>
              </ActivityRings>
              <div className="pu-metrics">
                {metrics.map(({ key, color, unit, label }) => {
                  const Icon = icons[key]
                  return (
                    <div key={key} style={{ '--pu-color': color } as CSSProperties}>
                      <span>
                        <Icon size={17} />
                      </span>
                      <div>
                        <small>{copy(label)}</small>
                        <div>
                          <b>
                            <RollingNumber value={current[key]} />
                          </b>
                          <small>
                            {' '}
                            / {book.goals[key].toLocaleString(copy.locale)} {copy(unit)}
                          </small>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>
          <section className="pu-panel pu-trend">
            <div className="pu-heading">
              <h2>{copy('活动趋势')}</h2>
              <Segmented
                label={copy('趋势范围')}
                size="sm"
                value={range}
                onValueChange={span}
                options={[
                  { value: '7', label: copy('7 天') },
                  { value: '30', label: copy('30 天') },
                ]}
              />
            </div>
            <div className="pu-legend" role="group" aria-label={copy('趋势指标')}>
              {metrics.map((m) => (
                <button
                  key={m.key}
                  aria-pressed={m.key === metric}
                  onClick={() => select(m.key)}
                  style={{ '--pu-color': m.color } as CSSProperties}
                >
                  <i />
                  {copy(m.label)}
                </button>
              ))}
            </div>
            <TrendChart
              label={copy(axis.label) + copy('趋势')}
              height={139}
              color={axis.color}
              index={at - start}
              onIndexChange={(n) => changeDay(n + start)}
              data={trend.map((d) => ({ label: shortDate(d.date), value: d[axis.key] }))}
              formatValue={(v) => v.toLocaleString(copy.locale) + ' ' + copy(axis.unit)}
            />
          </section>
          <section className="pu-panel pu-calendar">
            <div className="pu-heading">
              <h2>{copy('运动日历')}</h2>
              <span>{copy('过去 12 周')}</span>
            </div>
            <div className="pu-heat">
              <div aria-hidden="true">
                {[0, 3, 6].map((i) => (
                  <span key={i}>{weekday(days[i])}</span>
                ))}
              </div>
              <Heatmap
                label={copy('每日运动时长')}
                index={at}
                onIndexChange={changeDay}
                color="#6b4af6"
                max={book.goals.minutes}
                data={series.map((d) => ({ label: dayLabel(d.date), value: d.minutes }))}
                formatValue={(v) => v + copy(' 分钟')}
              />
            </div>
            <div className="pu-key">
              <span>
                {series.filter((d) => d.minutes > 0).length} {copy('天有运动')}
              </span>
              <div>
                {copy('少')}
                <i />
                <i />
                <i />
                <i />
                <i />
                {copy('多')}
              </div>
            </div>
          </section>
          <section className="pu-panel pu-records">
            <div className="pu-heading">
              <h2>{copy('训练记录')}</h2>
              <span>
                {dayLabel(current.date)} · {current.records.length}{' '}
                {copy.en && current.records.length === 1 ? 'session' : copy('次')}
              </span>
            </div>
            {current.records.length ? (
              current.records.map((w) => {
                const Icon = sportIcons[kinds.indexOf(w.kind)]
                return (
                  <div key={w.id} className="pu-entry">
                    <div className={'pu-icon pu-kind-' + kinds.indexOf(w.kind)}>
                      <Icon size={21} />
                    </div>
                    <div>
                      <b>{copy(w.kind)}</b>
                      <small>{w.sample ? copy('示例记录') : w.note || copy('手动记录')}</small>
                    </div>
                    <div>
                      <b>
                        {w.minutes} {copy('分钟')}
                      </b>
                      <small>
                        {w.energy} {copy('千卡 ·')} {w.steps.toLocaleString(copy.locale)} {copy('步')}
                      </small>
                    </div>
                    <ActionMenu
                      label={copy('管理') + copy(w.kind) + copy('记录')}
                      trigger={<Ellipsis size={19} />}
                      items={[
                        { label: copy('编辑记录'), icon: <Pencil size={15} />, value: 'edit' },
                        {
                          label: copy('删除记录'),
                          icon: <Trash2 size={15} />,
                          value: 'delete',
                          danger: true,
                        },
                      ]}
                      onSelect={(key) => (key === 'edit' ? log(w) : ask(w))}
                    />
                  </div>
                )
              })
            ) : (
              <div className="pu-empty">
                <Activity size={29} />
                <p>{copy('这一天还没有训练记录')}</p>
                <Button variant="secondary" pill onClick={() => log()}>
                  {copy('记录第一次训练')}
                </Button>
              </div>
            )}
            {!!current.records.length && (
              <button className="pu-more" onClick={() => log()}>
                <Plus size={16} />
                {copy('添加记录')}
              </button>
            )}
          </section>
        </div>
        <p className="pu-foot">{copy('数据仅保存在此浏览器。可隐藏示例数据，单独查看自己的训练。')}</p>
      </div>

      <Sheet
        closeLabel={copy('关闭面板')}
        title={draft.id ? copy('编辑训练') : copy('记录训练')}
        description={copy('可补记最近 12 周的训练。请填写这次训练的读数。')}
        open={formOpen}
        onOpenChange={open}
        width={458}
        footer={
          <Button className="pu-save" type="submit" form="pu-entry-form" pill size="lg">
            {copy('保存记录')}
          </Button>
        }
      >
        <form key={draft.id + draft.day} id="pu-entry-form" className="pu-form" onSubmit={submit}>
          <Select label={copy('运动类型')} name="kind" defaultValue={draft.kind}>
            {kinds.map((k) => (
              <option value={k} key={k}>
                {copy(k)}
              </option>
            ))}
          </Select>
          <Input
            label={copy('训练日期')}
            name="day"
            type="date"
            required
            min={series[0].day}
            max={series[last].day}
            defaultValue={draft.day}
          />
          {metrics.map(({ label, key, max, unit }) => (
            <Input
              label={copy(label)}
              type="number"
              required
              inputMode="numeric"
              name={key}
              defaultValue={draft[key]}
              min={key === 'minutes' ? 1 : 0}
              max={max}
              step={1}
              key={key}
              trailing={copy(unit)}
            />
          ))}
          <Input
            label={copy('备注')}
            name="note"
            maxLength={46}
            defaultValue={draft.note}
            placeholder={copy('例如，沿江慢跑')}
          />
        </form>
      </Sheet>
      <Sheet
        closeLabel={copy('关闭面板')}
        title={copy('设置每日目标')}
        open={goalOpen}
        onOpenChange={openGoals}
        description={copy('保存后，圆环与日历会按新目标重新计算。')}
        footer={
          <Button
            className="pu-save"
            onClick={() => {
              store({ ...book, goals: targets })
              openGoals(false)
              notify(copy('每日目标已更新'))
            }}
            pill
            size="lg"
          >
            {copy('保存目标')}
          </Button>
        }
      >
        <div className="pu-targets">
          {metrics.map(({ label, key, max, unit, by }) => (
            <div key={key}>
              <span>
                {copy(label)} · {copy(unit)}
              </span>
              <Stepper
                labels={
                  copy.en
                    ? {
                        decrease: 'Decrease ' + copy(label) + copy('目标'),
                        increase: 'Increase ' + copy(label) + copy('目标'),
                      }
                    : undefined
                }
                label={copy(label) + copy('目标')}
                value={targets[key]}
                min={1}
                max={max}
                step={by}
                onValueChange={(n) => adjust({ ...targets, [key]: Math.round(n) })}
              />
            </div>
          ))}
          <Button variant="ghost" size="sm" onClick={() => adjust(seed.goals)}>
            <RotateCcw size={15} />
            {copy('恢复默认目标')}
          </Button>
        </div>
      </Sheet>
      <Dialog
        closeLabel={copy('关闭')}
        open={!!remove}
        onOpenChange={() => ask(undefined)}
        title={copy('删除这条记录？')}
        description={dayName + ' · ' + copy(remove?.kind ?? '') + ' · ' + remove?.minutes + copy(' 分钟')}
        footer={
          <>
            <Button variant="secondary" onClick={() => ask(undefined)}>
              {copy('取消')}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                store({ ...book, entries: book.entries.filter((w) => w.id !== remove?.id) })
                ask(undefined)
                notify(copy('记录已删除'))
              }}
            >
              {copy('确认删除')}
            </Button>
          </>
        }
      />
    </div>
  )
}
