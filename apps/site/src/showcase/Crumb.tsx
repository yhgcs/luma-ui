import { useState, useEffect } from 'react'
import { AnalogClock, MorphPanel, InkStamp, Stepper, Checkbox, Button, Dialog } from 'luma-kit-react'
import { Wheat, Plus, RotateCcw, Play, Pause, ArrowRight, AlarmClock, Check } from 'lucide-react'
import { useEnglish, useNotice } from '../shared'
import { useSaved } from './storage'
import { atStep, remaining, schedule, isBake, bakes, fresh } from './baking'
import { Bread } from './Bread'
import './crumb.css'
const two = (n: number) => String(n).padStart(2, '0')
export default function Crumb() {
  const en = useEnglish(),
    k = Number(en),
    notice = useNotice()
  const [plan, save] = useSaved('crumb', fresh(0), isBake)
  const [now, time] = useState(Date.now)
  const [confirm, ask] = useState<number | null>(null)
  const { recipe, step, amount, checked, deadline, finish, done } = plan
  const bake = bakes[recipe]
  const steps = schedule(recipe, finish)
  const current = steps[step],
    last = step === steps.length - 1
  const rest = remaining(plan, now)
  const left = two(Math.floor(rest / 60)) + ':' + two(rest % 60)
  const [h, m] = finish.split(':').map(Number)
  const end = en ? 'Ready at' : '出炉时间',
    portion = en ? 'Servings' : '份量'
  const start = en ? 'Start timer' : '开始计时',
    pause = en ? 'Pause timer' : '暂停计时'
  const previous = en ? 'Prev. day' : '前一天'
  useEffect(() => {
    if (!deadline) return
    const id = setInterval(() => time(Date.now()), 400)
    return () => clearInterval(id)
  }, [deadline])
  useEffect(() => {
    if (!deadline || rest > 0) return
    save({ ...plan, deadline: 0, remaining: 0 })
    notice(en ? 'Step timer finished' : '本步计时已结束')
  }, [rest, deadline, notice, plan, save, en])
  function switchTo(i: number) {
    if (deadline) ask(i)
    else save(fresh(i))
  }
  function toggle() {
    const t = Date.now()
    time(t)
    save(
      deadline
        ? { ...plan, remaining: remaining(plan, t), deadline: 0 }
        : { ...plan, deadline: t + (rest || current.minutes * 60) * 1000 },
    )
  }
  function mark(n: number, on: boolean) {
    save({ ...plan, checked: on ? [...checked, n] : checked.filter((i) => i !== n) })
  }
  function complete(on: boolean) {
    save({ ...plan, done: on, deadline: 0, remaining: remaining(plan, Date.now()) })
  }
  return (
    <div className="cr-app">
      <header>
        <h1>
          <Wheat size={30} />
          Crumb
        </h1>
        <div className="cr-recipes">
          {bakes.map((b, i) => (
            <button
              key={i}
              aria-pressed={i === recipe}
              onClick={() => {
                if (i !== recipe) switchTo(i)
              }}
            >
              {b.name[k]}
            </button>
          ))}
        </div>
        <button onClick={() => ask(recipe)}>
          <RotateCcw size={15} />
          {en ? 'Start over' : '重新计划'}
        </button>
      </header>
      <div className="cr-stage">
        <section className="cr-story">
          <div className="cr-card">
            <div className="cr-lead">
              <span>RECIPE　N° 0{recipe + 1}</span>
              <span>✽　{steps.reduce((n, s) => s.minutes + n, 0)} MIN</span>
            </div>
            <h2>{bake.title[k]}</h2>
            <div className="cr-bread" key={recipe}>
              <Bread recipe={recipe} />
            </div>
            <div className="cr-count">
              <div>
                <span>{portion}</span>
                <Stepper
                  label={portion}
                  value={amount}
                  min={1}
                  max={24}
                  onValueChange={(n) => save({ ...plan, amount: n, checked: [] })}
                  labels={
                    en
                      ? { decrease: 'Fewer servings', increase: 'More servings' }
                      : { decrease: '减少份量', increase: '增加份量' }
                  }
                />
              </div>
              <InkStamp
                label={en ? 'Mark the bake complete' : '标记烘焙完成'}
                pressed={done}
                onPressedChange={complete}
                ink="#96311c"
              >
                {done ? <Check size={16} /> : <Plus size={16} />}
                {en ? 'BAKED' : '已出炉'}
              </InkStamp>
            </div>
          </div>
          <MorphPanel summary={en ? 'Baker’s notes' : '烘焙手记'} className="cr-note">
            {en
              ? 'A practice plan. Scaling changes weights and clears checks. Timing stays fixed. Progress lives in this browser. Timers only show alerts while this page is open.'
              : '练习用计划。调整份量会换算重量并清空勾选，时长保持不变。进度保存在当前浏览器，计时提醒仅在页面打开时出现。'}
          </MorphPanel>
        </section>
        <section className="cr-plan">
          <div className="cr-stock">
            <div className="cr-section">
              <h2>{en ? 'Ingredients' : '食材清单'}</h2>
              <span>
                {checked.length} / {bake.materials.length}
              </span>
            </div>
            <div className="cr-items">
              {bake.materials.map(([zh, eng, grams], i) => (
                <div key={i} data-checked={checked.includes(i)}>
                  <Checkbox
                    label={en ? eng : zh}
                    checked={checked.includes(i)}
                    onCheckedChange={(next) => mark(i, next)}
                  />
                  <b>{Math.round((grams * 10 * amount) / bake.servings) / 10} g</b>
                </div>
              ))}
            </div>
          </div>
          <div className="cr-timing">
            <div className="cr-section">
              <h2>{en ? 'Bake schedule' : '烘焙时间表'}</h2>
              <label>
                {end}
                <input
                  aria-label={end}
                  type="time"
                  required
                  value={finish}
                  onChange={(e) => {
                    if (e.target.value) save({ ...plan, finish: e.target.value })
                  }}
                />
              </label>
            </div>
            <div className="cr-timeline">
              <div className="cr-steps">
                {steps.map((s, i) => (
                  <button
                    key={i}
                    disabled={!!deadline && i !== step}
                    aria-pressed={step === i}
                    onClick={() => {
                      if (step !== i) save(atStep(plan, i))
                    }}
                  >
                    <time>
                      {s.previous && <small>{previous} </small>}
                      {s.clock}
                    </time>
                    <i />
                    {s.label[k]} <b>{s.minutes} min</b>
                  </button>
                ))}
              </div>
              <div className="cr-when">
                <AnalogClock
                  label={end}
                  seconds={(h * 60 + m) * 60}
                  size={132}
                  dial="#fff3d1"
                  ink="#5b371e"
                  accent="#bd4d23"
                  signature="CRUMB"
                />
                <b>
                  {end} · {finish}
                </b>
              </div>
            </div>
          </div>
          <div className="cr-timer">
            <div>
              <AlarmClock size={19} />
              {done ? (en ? 'Done' : '已出炉') : current.label[k]}
              <b>{done ? '✓' : left}</b>
            </div>
            <div>
              <button
                aria-label={en ? 'Reset timer' : '重置计时'}
                disabled={done}
                onClick={() => save(atStep(plan, step))}
              >
                <RotateCcw size={17} />
              </button>
              <Button variant="solid" pill onClick={toggle} disabled={done}>
                {deadline ? <Pause size={15} /> : <Play size={15} />}
                {deadline ? pause : start}
              </Button>
              <button
                className="cr-next"
                onClick={() => {
                  if (done) save(atStep(plan, 0))
                  else if (last) complete(true)
                  else save(atStep(plan, step + 1))
                }}
              >
                {done
                  ? en
                    ? 'Restart'
                    : '重新开始'
                  : last
                    ? en
                      ? 'Finish'
                      : '出炉'
                    : en
                      ? 'Next'
                      : '下一步'}
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </section>
      </div>
      <Dialog
        open={confirm !== null}
        title={en ? 'Start a fresh plan?' : '重新开始计划？'}
        closeLabel={en ? 'Close' : '关闭'}
        onOpenChange={(v) => {
          if (!v) ask(null)
        }}
        footer={
          <Button
            variant="solid"
            onClick={() => {
              save(fresh(confirm ?? recipe))
              ask(null)
            }}
          >
            {en ? 'Start fresh' : '重新开始'}
          </Button>
        }
      >
        <p>
          {en
            ? 'Your timer will stop and the current checklist will be cleared.'
            : '当前计时器会停止，食材勾选会清空。'}
        </p>
      </Dialog>
    </div>
  )
}
