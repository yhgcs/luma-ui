import { useState, type CSSProperties } from 'react'
import { ChoiceChips, PeelSticker, ConfettiButton, Slider, Button, Dialog, Input } from 'luma-kit-react'
import { Dices, Bookmark, ArrowRight, RotateCcw, Trash2, Download, Star } from 'lucide-react'
import { useEnglish, useNotice } from '../shared'
import { useSaved } from './storage'
import { Glass } from './Glass'
import { flavors, toppings, parts, validRecipes, remix, original, type Mix, type Recipe } from './mix'
import './fizz.css'

export default function Fizz() {
  const en = useEnglish(),
    k = Number(en),
    notice = useNotice()
  const [mix, change] = useState<Mix>(original),
    [shake, bump] = useState(0)
  const [recipes, store] = useSaved<Recipe[]>('fizz', [], validRecipes)
  const [mode, open] = useState<'read' | 'save' | 'remove' | null>(null),
    [name, write] = useState('')
  const [id, edit] = useState(''),
    [peeled, peel] = useState(false)
  const flavor = flavors[mix.flavor],
    fruit = flavor.label[k],
    { juice, water } = parts(mix)
  const juiceText = en ? 'Juice' : '果汁',
    waterText = en ? 'Sparkling water' : '气泡水',
    book = en ? 'Recipes' : '配方簿',
    save = en ? 'Save recipe' : '保存配方',
    title = en ? 'House soda' : '本店特调',
    cancel = en ? 'Cancel' : '取消'
  const data = [
    name || fruit + ' / ' + title,
    fruit,
    mix.volume + ' ml',
    juiceText + ' ' + juice + ' ml',
    waterText + ' ' + water + ' ml',
    ...mix.extras.map((n) => toppings[Number(n)][k]),
  ].join('\n')
  function set(m: Partial<Mix>) {
    change({ ...mix, ...m })
  }
  function load(m: Mix, uid = '', label = '') {
    change(m)
    edit(uid)
    write(label)
    peel(false)
    bump((s) => s + 1)
    open(null)
  }
  function submit() {
    if (!name.trim() || (!id && recipes.length >= 24)) return
    const saved = { ...mix, name: name.trim(), id: id || Date.now().toString() }
    store(id ? recipes.map((s) => (s.id === id ? saved : s)) : [saved, ...recipes])
    edit(saved.id)
    write(saved.name)
    notice(en ? 'Recipe saved' : '配方已保存')
    open(null)
  }
  const [remove, pick] = useState('')
  const amount = en ? 'Serving size' : '饮品容量',
    strength = en ? 'Juice ratio' : '果汁占比'
  return (
    <div
      className="fz-app"
      style={{ '--fz-sky': flavor.sky, '--fz-accent': flavor.accent } as CSSProperties}
    >
      <header>
        <h1>Fizz!</h1>
        <span>{en ? 'Soda club' : '气泡调饮社'}</span>
        <button onClick={() => open('read')}>
          <Bookmark size={17} />
          {book} · {recipes.length}
        </button>
      </header>
      <div className="fz-stage">
        <section className="fz-counter">
          <div className="fz-bubbles" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <i key={i} />
            ))}
          </div>
          <div className="fz-countertop" />
          <div className="fz-shake" key={shake}>
            <Glass mix={mix} label={en ? 'Glass level' : '杯中液位'} />
          </div>
          <div className="fz-stamp">
            <PeelSticker
              label={en ? 'Reveal quantities' : '揭开查看用量'}
              size={156}
              open={peeled}
              onOpenChange={peel}
              reveal={
                <div>
                  <strong>{juice} ml</strong>
                  {juiceText}
                  <strong>{water} ml</strong>
                  {waterText}
                </div>
              }
            >
              <div>
                <Star size={22} fill="currentColor" />
                <strong>{mix.volume} ml</strong>
                {en ? 'Peel for recipe' : '揭开看配比'}
              </div>
            </PeelSticker>
          </div>
          <ConfettiButton className="fz-surprise" onClick={() => load(remix(mix.flavor))}>
            <Dices size={19} />
            {en ? 'Surprise me' : '随机调一杯'}
          </ConfettiButton>
        </section>
        <section className="fz-recipe">
          <div>
            <div className="fz-title">
              <div>
                <b>{en ? 'MIX YOUR OWN' : '我的特调'}</b>
                <h2>{en ? fruit + ' fizz' : fruit + '气泡饮'}</h2>
              </div>
              <button
                aria-label={en ? 'Reset recipe' : '恢复初始配方'}
                title={en ? 'Reset recipe' : '恢复初始配方'}
                onClick={() => load(original)}
              >
                <RotateCcw size={20} />
              </button>
            </div>
            <div className="fz-flavors" role="group" aria-label={en ? 'Flavor' : '果味'}>
              {flavors.map(({ label, color }, i) => (
                <button key={i} aria-pressed={i === mix.flavor} onClick={() => set({ flavor: i })}>
                  <span style={{ backgroundColor: color }} />
                  {label[k]}
                </button>
              ))}
            </div>
            <h3>
              {amount}
              <b>{mix.volume} ml</b>
            </h3>
            <Slider
              aria-label={amount}
              min={180}
              max={480}
              step={10}
              value={mix.volume}
              onValueChange={(volume) => set({ volume })}
            />
            <h3>
              {strength}
              <b>{mix.strength}%</b>
            </h3>
            <Slider
              aria-label={strength}
              min={10}
              max={70}
              step={5}
              value={mix.strength}
              onValueChange={(strength) => set({ strength })}
            />
            <h3>{en ? 'Extras' : '加料'}</h3>
            <ChoiceChips
              label={en ? 'Extras' : '加料'}
              options={toppings.map((v, i) => ({ value: String(i), label: v[k] }))}
              value={mix.extras}
              onValueChange={(extras) => set({ extras })}
            />
            <div className="fz-actions">
              <button
                className="fz-save"
                onClick={() => {
                  if (!id) write(fruit + (en ? ' fizz' : '特调'))
                  open('save')
                }}
              >
                {id ? (en ? 'Update recipe' : '更新配方') : save}
                <ArrowRight size={19} />
              </button>
              <a
                aria-label={en ? 'Download recipe' : '下载配方'}
                title={en ? 'Download recipe' : '下载配方'}
                href={'data:text/plain;charset=utf-8,' + encodeURIComponent(data)}
                download="Fizz.txt"
              >
                <Download size={19} />
              </a>
            </div>
          </div>
        </section>
      </div>
      <Dialog
        open={!!mode}
        onOpenChange={(v) => {
          if (!v) open(null)
        }}
        closeLabel={en ? 'Close' : '关闭'}
        title={
          mode === 'read'
            ? book
            : mode === 'remove'
              ? en
                ? 'Delete this recipe?'
                : '删除这个配方？'
              : save
        }
      >
        {mode === 'read' ? (
          <div className="fz-list">
            {!recipes.length && (
              <p>
                {en ? 'Save your first mix to find it here.' : '保存第一杯特调后，就能在这里找到它。'}
              </p>
            )}
            {recipes.map((m) => (
              <div key={m.id}>
                <button onClick={() => load(m, m.id, m.name)}>
                  <i style={{ background: flavors[m.flavor].color }} />
                  <span>
                    {m.name}
                    <small>
                      {flavors[m.flavor].label[k]} · {m.volume} ml · {m.strength}%
                    </small>
                  </span>
                </button>
                <button
                  aria-label={(en ? 'Delete ' : '删除 ') + m.name}
                  onClick={() => {
                    pick(m.id)
                    open('remove')
                  }}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
            <Button variant="secondary" onClick={() => load(original)}>
              {en ? 'New recipe' : '新建配方'}
            </Button>
          </div>
        ) : mode === 'remove' ? (
          <div className="fz-list">
            <p>{recipes.find((s) => s.id === remove)?.name}</p>
            <Button
              variant="danger"
              onClick={() => {
                store(recipes.filter((s) => s.id !== remove))
                if (id === remove) {
                  edit('')
                  write('')
                }
                open('read')
              }}
            >
              {en ? 'Delete' : '确认删除'}
            </Button>
            <Button variant="secondary" onClick={() => open('read')}>
              {cancel}
            </Button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              submit()
            }}
            className="fz-list"
          >
            <p>
              {juiceText} {juice} ml · {waterText} {water} ml
            </p>
            <Input
              label={en ? 'Recipe name' : '配方名称'}
              value={name}
              maxLength={32}
              onChange={(e) => write(e.target.value)}
            />
            {recipes.length >= 24 && !id ? (
              <p>{en ? 'Delete one of your 24 recipes first.' : '最多保存 24 杯，请先删除一个配方。'}</p>
            ) : (
              <Button type="submit" disabled={!name.trim()}>
                {en ? 'Save' : '保存'}
              </Button>
            )}
            {id && recipes.length < 24 && (
              <Button
                variant="secondary"
                onClick={() => {
                  edit('')
                  write((name + (en ? ' copy' : ' 副本')).slice(0, 32))
                }}
              >
                {en ? 'Save as a copy' : '另存为新配方'}
              </Button>
            )}
          </form>
        )}
      </Dialog>
    </div>
  )
}
