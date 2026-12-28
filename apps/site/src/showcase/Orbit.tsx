import { useEffect, useState } from 'react'
import {
  Button,
  Checkbox,
  Dialog,
  Input,
  WeekStrip,
  BarChart,
  CommandPalette,
  ReorderList,
  Segmented,
  SwipeActions,
} from 'luma-kit-react'
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Circle,
  Orbit as OrbitIcon,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { useEnglish, useNotice } from '../shared'
import { OrbitArt } from './OrbitArt'
import { useSaved } from './storage'
import {
  dateKey,
  dateOf,
  offset,
  week,
  sampleTasks,
  titleOf,
  groups,
  reorder,
  validTasks,
  type Task,
} from './planner'
import './orbit.css'

export default function Orbit() {
  const en = useEnglish(),
    notify = useNotice(),
    locale = en ? 'en-US' : 'zh-CN'
  const [date, choose] = useState(() => offset(new Date(), 0))
  const [seed] = useState(() => sampleTasks(new Date()))
  const [tasks, save] = useSaved<Task[]>('orbit-tasks', seed, validTasks)
  const [draft, edit] = useState<Task>()
  const [palette, search] = useState(false)
  const [previous, remember] = useState<{ tasks: Task[]; date: Date; message: string }>()
  const [clear, confirm] = useState(false)
  const today = offset(new Date(), 0)
  const day = dateKey(date)
  const dates = week(date)
  const entries = tasks.filter((t) => t.day === day)
  const completed = entries.filter((t) => t.done).length
  const current = day === dateKey(today)
  const heading = current
    ? en
      ? 'Today'
      : '今天'
    : new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(date)
  const fmt = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' })
  const names = new Intl.DateTimeFormat(locale, { weekday: en ? 'short' : 'narrow' })
  const group = (i: number) => groups[i][Number(en)]
  const newTask = en ? 'New task' : '新建任务'
  const editTask = en ? 'Edit task' : '编辑任务'
  const actions = en ? 'Find a task or action' : '搜索任务或操作'
  const close = en ? 'Close' : '关闭'
  const todayLabel = en ? 'Go to today' : '回到今天'
  const listLabel = en ? 'Daily tasks' : '当天任务'
  const weekly = en ? 'Week at a glance' : '本周安排'
  const clearLabel = en ? 'Clear sample tasks' : '清除示例任务'
  const remove = en ? 'Delete' : '删除'
  const editing = draft?.id !== ''

  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === 'k' &&
        !e.isComposing &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault()
        search(true)
      }
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [])

  function commit(next: Task[], message?: string) {
    remember(message ? { message, tasks, date } : undefined)
    save(next)
  }
  function create() {
    edit({ id: '', title: '', time: '', day, done: false, group: 0 })
  }
  function update() {
    if (!draft || !titleOf(draft, en).trim()) return
    const item = {
      ...draft,
      id: draft.id || 'task-' + Date.now(),
      title: titleOf(draft, en).trim(),
      sample: undefined,
    }
    if (!validTasks([item])) return
    commit(editing ? tasks.map((t) => (t.id === item.id ? item : t)) : [item, ...tasks])
    choose(dateOf(item.day))
    edit(undefined)
    notify(en ? 'Task saved' : '任务已保存')
  }
  function action(t: Task, id: string) {
    if (id === 'delete') {
      commit(
        tasks.filter((s) => s.id !== t.id),
        en ? 'Task deleted' : '任务已删除',
      )
    } else {
      const tomorrow = offset(dateOf(t.day), 1)
      commit(
        tasks.map((s) => (s.id === t.id ? { ...s, day: dateKey(tomorrow) } : s)),
        en ? 'Moved to ' + fmt.format(tomorrow) : '已移至 ' + fmt.format(tomorrow),
      )
    }
  }
  function run(id: string) {
    if (id === 'new') create()
    else if (id === 'today') choose(today)
    else {
      const task = tasks.find((s) => 'edit-' + s.id === id)
      if (task) {
        choose(dateOf(task.day))
        edit(task)
      }
    }
  }
  const counts = dates.map((d) => tasks.filter((t) => t.day === dateKey(d)).length)
  const planned = counts.reduce((a, b) => a + b, 0)
  const ratio = entries.length ? completed / entries.length : 0

  return (
    <div className="or-app">
      <div className="or-shell">
        <header className="or-header">
          <h1>
            <OrbitIcon size={30} />
            Orbit
          </h1>
          <button className="or-find" onClick={() => search(true)} aria-keyshortcuts="Meta+k Control+k">
            <Search size={17} />
            <span>{actions}</span>
            <kbd aria-hidden="true">⌘ K</kbd>
          </button>
          <Button pill onClick={create}>
            <Plus size={18} />
            {newTask}
          </Button>
        </header>
        <div className="or-work">
          <section className="or-agenda">
            <div className="or-heading">
              <h2>{heading}</h2>
              <span>{fmt.format(date)}</span>
              {!current && <button onClick={() => choose(today)}>{todayLabel}</button>}
            </div>
            <WeekStrip
              label={en ? 'Select a day' : '选择日期'}
              locale={locale}
              marks={tasks.map((t) => dateOf(t.day))}
              value={date}
              onValueChange={choose}
            />
            <div className="or-list-title">
              <h3>{listLabel}</h3>
              <span>
                {completed} / {entries.length}
              </span>
            </div>
            {entries.length ? (
              <ReorderList
                label={listLabel}
                labels={en ? undefined : { move: '移动', up: '上移', down: '下移' }}
                onOrderChange={(ids) => commit(reorder(tasks, day, ids))}
                items={entries.map((t) => {
                  const title = titleOf(t, en)
                  return {
                    id: t.id,
                    label: title,
                    content: (
                      <SwipeActions
                        label={(en ? 'Actions for ' : '任务操作 ') + title}
                        onAction={(id) => action(t, id)}
                        actions={[
                          {
                            id: 'next',
                            label: en ? 'Next day' : '移至次日',
                            icon: <ArrowRight size={16} />,
                          },
                          { id: 'delete', label: remove, icon: <Trash2 size={16} />, danger: true },
                        ]}
                      >
                        <div className="or-task" data-done={t.done}>
                          <Checkbox
                            aria-label={title}
                            checked={t.done}
                            onCheckedChange={(done) =>
                              commit(tasks.map((item) => (item.id === t.id ? { ...item, done } : item)))
                            }
                          />
                          <button onClick={() => edit(t)} aria-description={editTask}>
                            <b>{title}</b>
                            <span>
                              <i data-group={t.group} />
                              {group(t.group)}
                              {t.time && <time>{t.time}</time>}
                            </span>
                          </button>
                        </div>
                      </SwipeActions>
                    ),
                  }
                })}
              />
            ) : (
              <div className="or-empty">
                <CalendarDays size={34} />
                <p>{en ? 'Nothing planned yet.' : '这天还没有安排。'}</p>
                <Button variant="secondary" pill onClick={create}>
                  <Plus size={16} />
                  {newTask}
                </Button>
              </div>
            )}
            <footer>
              <span>
                {en ? 'Swipe for actions. Drag the grip to reorder.' : '侧滑查看操作，拖动手柄排序。'}
              </span>
              {tasks.some((t) => t.sample !== undefined) && (
                <button onClick={() => confirm(true)}>{clearLabel}</button>
              )}
            </footer>
          </section>
          <aside>
            <div className="or-day">
              <OrbitArt ratio={ratio} />
              <div>
                <h3>
                  {entries.length && ratio === 1
                    ? en
                      ? 'All done'
                      : '全部完成'
                    : en
                      ? 'Daily progress'
                      : '当日进度'}
                </h3>
                <strong aria-live="polite">
                  {Math.round(ratio * 100)}
                  <span>%</span>
                </strong>
              </div>
            </div>
            <div className="or-week">
              <h3>{weekly}</h3>
              <p>{en ? planned + ' tasks scheduled' : '共安排 ' + planned + ' 项任务'}</p>
              <BarChart
                label={weekly}
                index={(date.getDay() + 6) % 7}
                color="#6951ca"
                height={132}
                onIndexChange={(i) => choose(dates[i])}
                data={dates.map((d, i) => ({ label: names.format(d), value: counts[i] }))}
              />
            </div>
          </aside>
        </div>
      </div>
      {previous && (
        <div className="or-undo">
          <span role="status">{previous.message}</span>
          <button
            onClick={() => {
              save(previous.tasks)
              choose(previous.date)
              remember(undefined)
            }}
          >
            {en ? 'Undo' : '撤销'}
          </button>
          <button aria-label={close} onClick={() => remember(undefined)}>
            <X size={16} />
          </button>
        </div>
      )}
      <CommandPalette
        title={en ? 'Quick actions' : '快捷操作'}
        open={palette}
        onOpenChange={search}
        placeholder={actions}
        closeLabel={close}
        empty={en ? 'No matching tasks or actions' : '没有匹配的任务或操作'}
        onSelect={run}
        commands={[
          { id: 'new', label: newTask, icon: <Plus size={17} /> },
          { id: 'today', label: todayLabel, icon: <CalendarDays size={17} /> },
          ...tasks.map((t) => ({
            id: 'edit-' + t.id,
            label: titleOf(t, en),
            keywords: [group(t.group), t.day, t.time],
            hint: fmt.format(dateOf(t.day)),
            icon: t.done ? <CheckCircle2 size={16} /> : <Circle size={16} />,
          })),
        ]}
      />
      <Dialog
        title={clearLabel}
        closeLabel={close}
        description={
          en ? 'Your own tasks will stay in this browser.' : '你创建或编辑过的任务会保留在当前浏览器中。'
        }
        open={clear}
        onOpenChange={confirm}
      >
        <div className="or-form-actions">
          <Button variant="secondary" onClick={() => confirm(false)}>
            {en ? 'Cancel' : '取消'}
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              commit(
                tasks.filter((t) => t.sample === undefined),
                en ? 'Sample tasks removed' : '已清除示例任务',
              )
              confirm(false)
            }}
          >
            {en ? 'Clear samples' : '确认清除'}
          </Button>
        </div>
      </Dialog>
      <Dialog
        title={editing ? editTask : newTask}
        open={!!draft}
        onOpenChange={(v) => {
          if (!v) edit(undefined)
        }}
        closeLabel={close}
      >
        {draft && (
          <form
            className="or-form"
            onSubmit={(e) => {
              e.preventDefault()
              update()
            }}
          >
            <Input
              required
              maxLength={100}
              label={en ? 'Task name' : '任务名称'}
              value={titleOf(draft, en)}
              autoFocus
              onChange={(e) => edit({ ...draft, sample: undefined, title: e.target.value })}
            />
            <div>
              <Input
                type="date"
                required
                min="0001-01-01"
                max="9999-12-31"
                label={en ? 'Date' : '日期'}
                value={draft.day}
                onChange={(e) => edit({ ...draft, day: e.target.value })}
              />
              <Input
                type="time"
                label={en ? 'Time (optional)' : '时间（可选）'}
                value={draft.time}
                onChange={(e) => edit({ ...draft, time: e.target.value })}
              />
            </div>
            <Segmented
              label={en ? 'Category' : '分类'}
              stretch
              size="sm"
              value={String(draft.group)}
              onValueChange={(v) => edit({ ...draft, group: Number(v) })}
              options={groups.map((_, i) => ({ label: group(i), value: String(i) }))}
            />
            <div className="or-form-actions">
              {editing && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    action(draft, 'delete')
                    edit(undefined)
                  }}
                >
                  {remove}
                </Button>
              )}
              <Button variant="secondary" onClick={() => edit(undefined)}>
                {en ? 'Cancel' : '取消'}
              </Button>
              <Button type="submit" disabled={!titleOf(draft, en).trim() || !draft.day}>
                {en ? 'Save task' : '保存任务'}
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  )
}
