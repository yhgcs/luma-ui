import { useCopy } from './copy'
import { useState, useRef, useLayoutEffect } from 'react'
import {
  Accordion,
  Button,
  Dialog,
  Sheet,
  Steps,
  Stepper,
  Rating,
  Reaction,
  RollingNumber,
  TiltCard,
  MagneticButton,
  ColorSwatch,
} from 'luma-kit-react'
import {
  AudioLines,
  ShoppingBag,
  ArrowRight,
  Truck,
  Check,
  ZoomIn,
  Trash2,
  Headphones,
  AudioWaveform,
  BatteryFull,
  Package,
  Store,
  ChevronRight,
} from 'lucide-react'
import { sceneImage } from '../asset'
import { finishes, editions, describe, lineId, setUnits, totals, validBag, type Line } from './cart'
import { useSaved, isFlag } from './storage'
import './shop.css'

const shipping = [
  { label: '标准配送', details: '预计 2 至 4 天送达', fee: 0, icon: Truck },
  { label: '加急配送', details: '预计次日送达', fee: 25, icon: Package },
  { label: '到店自提', details: '体验店 · 当日可取', fee: 0, icon: Store },
]
const specs = [
  { icon: Headphones, name: '轻盈机身', value: '242 g' },
  { icon: AudioWaveform, name: '自适应降噪', value: '−42 dB' },
  { icon: BatteryFull, name: '最长续航', value: '48 小时' },
]
function Money({ amount }: { amount: number }) {
  return (
    <span className="au-price">
      ¥<RollingNumber value={amount} />
    </span>
  )
}

export default function Shop() {
  const copy = useCopy()
  const [bag, update] = useSaved<Line[]>('aural-bag', [], validBag)
  const [liked, like] = useSaved('aural-favorite', false, isFlag)
  const [color, pick] = useState<string>('pearl')
  const [edition, choose] = useState<string>('solo')
  const [zoom, expand] = useState(false)
  const [open, show] = useState(false)
  const [stage, go] = useState(0)
  const [shippingIndex, ship] = useState(0)
  const [receipt, confirm] = useState<{ total: number; count: number }>()
  const [rating, rate] = useState(0)
  // Move to the new step before the next Tab. The footer action may keep its DOM node.
  const stepTitle = useRef<HTMLHeadingElement>(null)
  const lines = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!open) return
    const target = stage === 0 ? lines.current : stepTitle.current
    target?.focus()
  }, [open, stage])
  const specsRef = useRef<HTMLDivElement>(null)
  const faqRef = useRef<HTMLElement>(null)
  const finishOptions = finishes.map(({ value, label, color }) => ({ value, label: copy(label), color }))
  const finish = finishes.find((t) => t.value === color)!
  const chosen = editions.find((t) => t.value === edition)!
  const { count, cost } = totals(bag)
  const delivery = shipping[shippingIndex]
  const total = cost + delivery.fee
  const current = { finish: finish.value, edition: chosen.value, units: 1 }
  const units = bag.find((it) => lineId(it) === lineId(current))?.units ?? 0
  function openBag(add = false) {
    if (add) update(setUnits(bag, current, units + 1))
    go(0)
    show(true)
    ship(0)
    rate(0)
  }
  function submit() {
    if (!count || stage !== 1) return
    confirm({ total, count })
    update([])
    go(2)
  }
  function scroll(target: HTMLElement | null) {
    target?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'center',
    })
  }
  return (
    <div className="au-app">
      <div className="au-shell">
        <header className="au-nav">
          <div className="au-brand">
            <AudioLines size={28} />
            Aural
          </div>
          <div className="au-links">
            <button onClick={() => scroll(specsRef.current)}>{copy('产品规格')}</button>
            <button onClick={() => scroll(faqRef.current)}>{copy('购买须知')}</button>
          </div>
          <button
            className="au-cart"
            onClick={() => openBag()}
            aria-label={copy('购物袋，') + count + (copy.en && count === 1 ? ' item' : copy(' 件商品'))}
          >
            <ShoppingBag size={18} />
            {copy('购物袋')}
            {count > 0 && <b key={count}>{count}</b>}
          </button>
        </header>
        <div className="au-product">
          <div className="au-stage">
            {finishes.map((f, i) => (
              <div
                aria-hidden="true"
                key={f.value}
                className="au-material"
                style={{
                  background: `radial-gradient(ellipse at 35% 23%,${f.light},${f.shade})`,
                  opacity: finish === f ? 1 : 0,
                  zIndex: -3 + i,
                }}
              />
            ))}
            <TiltCard angle={7} glare={false} className="au-art">
              <button
                className="au-zoom"
                onClick={() => expand(true)}
                aria-label={copy('放大查看') + copy(finish.label) + copy('耳机')}
              >
                {finishes.map((f) => (
                  <img
                    src={sceneImage(f.value)}
                    key={f.value}
                    draggable={false}
                    data-current={finish === f}
                    alt={finish === f ? copy(f.label) + copy(' Aural H1 头戴式耳机') : ''}
                  />
                ))}
              </button>
            </TiltCard>
            <span className="au-caption" aria-hidden="true">
              <span>0{finishes.indexOf(finish) + 1}</span> / 03　{copy(finish.label)}
            </span>
            <button className="au-magnify" aria-label={copy('放大产品图')} onClick={() => expand(true)}>
              <ZoomIn size={20} />
            </button>
          </div>
          <section className="au-info">
            <div className="au-type">{copy('无线降噪耳机')}</div>
            <h1>Aural H1</h1>
            <Money amount={chosen.price} />
            <div className="au-choice">
              <h2>
                {copy('颜色')} <span>{copy(finish.label)}</span>
              </h2>
              <ColorSwatch
                label={copy('耳机配色')}
                size="lg"
                options={finishOptions}
                value={color}
                onValueChange={pick}
              />
            </div>
            <div className="au-package">
              <h2>{copy('选择版本')}</h2>
              <div role="group" aria-label={copy('选择版本')}>
                {editions.map((item) => (
                  <button
                    type="button"
                    key={item.value}
                    aria-pressed={item === chosen}
                    onClick={() => choose(item.value)}
                  >
                    <span>
                      <b>{copy(item.label)}</b>
                      <small>{copy(item.detail)}</small>
                    </span>
                    <Money amount={item.price} />
                  </button>
                ))}
              </div>
            </div>
            <div className="au-actions">
              <MagneticButton
                variant="solid"
                size="lg"
                strength={4}
                pill
                onClick={() => openBag(true)}
                disabled={units >= 9}
              >
                {units >= 9 ? copy('此款已达 9 件上限') : copy('加入购物袋')}
                <ArrowRight size={18} />
              </MagneticButton>
              <Reaction label={copy('收藏耳机')} active={liked} onActiveChange={like} />
            </div>
            <p className="au-note">
              <Truck size={16} />
              {copy('标准配送免费 · 演示订单不会实际扣款')}
            </p>
          </section>
        </div>
        <div className="au-specs" ref={specsRef}>
          {specs.map(({ name, value, icon: Icon }) => (
            <div key={name}>
              <Icon size={29} />
              <span>
                <small>{copy(name)}</small>
                <b>{copy(value)}</b>
              </span>
            </div>
          ))}
        </div>
        <section className="au-faq" ref={faqRef}>
          <h2>{copy('购买须知')}</h2>
          <Accordion
            items={[
              {
                value: 'product',
                title: copy('两个版本有什么不同？'),
                content: copy(
                  '两款的耳机和充电线相同。旅行套装额外提供硬壳收纳包与 3.5 mm 音频线，可以在旅途中有线收听。',
                ),
              },
              {
                value: 'shipping',
                title: copy('能体验哪些配送方式？'),
                content: copy(
                  '模拟结算时可以选择免费标准配送、加急配送和到店自提。加急配送会在示例总额上增加 25 元。',
                ),
              },
              {
                value: 'demo',
                title: copy('购物袋和订单如何保存？'),
                content: copy(
                  '商品、价格和规格均为设计示例。购物袋和收藏仅保存在本浏览器，不会收集地址或支付信息。提交模拟订单后购物袋会清空。',
                ),
              },
            ]}
          />
        </section>
      </div>
      <Dialog
        closeLabel={copy('关闭')}
        open={zoom}
        onOpenChange={expand}
        title={'Aural H1 · ' + copy(finish.label)}
        className="au-viewer"
      >
        <img
          src={sceneImage(finish.value)}
          alt={copy(finish.label) + copy('耳机细节')}
          key={finish.value}
        />
        <ColorSwatch
          label={copy('放大图配色')}
          options={finishOptions}
          value={color}
          onValueChange={pick}
        />
      </Dialog>

      <Sheet
        closeLabel={copy('关闭面板')}
        title={[copy('购物袋'), copy('确认订单'), copy('订单完成')][stage]}
        width={480}
        open={open}
        onOpenChange={show}
        footer={
          stage === 2 || !count ? (
            <Button pill variant="solid" className="au-next" onClick={() => show(false)}>
              {stage === 2 ? copy('完成体验') : copy('继续选购')}
            </Button>
          ) : (
            <div className="au-pay">
              <div>
                <span>
                  {copy('合计 ·')} {count} {copy.en && count === 1 ? 'item' : copy('件')}
                </span>
                <Money amount={stage === 1 ? total : cost} />
              </div>
              <Button pill variant="solid" size="lg" onClick={() => (stage === 1 ? submit() : go(1))}>
                {stage === 1 ? copy('提交模拟订单') : copy('去结算')}
                <ChevronRight size={17} />
              </Button>
            </div>
          )
        }
      >
        {(count > 0 || stage === 2) && (
          <Steps
            label={copy('购物流程')}
            current={stage}
            onStepChange={stage === 2 ? undefined : go}
            items={[copy('购物袋'), copy('配送方式'), copy('完成')]}
          />
        )}
        {!count && !stage && (
          <div className="au-success">
            <ShoppingBag size={42} />
            <h3>{copy('购物袋还是空的')}</h3>
            <p>{copy('选好配色和版本，再把耳机加入购物袋。')}</p>
          </div>
        )}
        {stage < 2 && count > 0 && (
          <div className="au-lines" ref={lines} role="group" aria-label={copy('已选商品')} tabIndex={-1}>
            {bag.map((line) => {
              const { finish: f, edition: variant } = describe(line)
              const name = copy(f.label) + (copy.en ? ' ' : '') + copy(variant.label)
              return (
                <div className="au-line" key={lineId(line)}>
                  <img alt="" src={sceneImage(f.value)} />
                  <div>
                    <div>
                      <b>Aural H1</b>
                      <Money amount={variant.price * line.units} />
                    </div>
                    <p>
                      {copy(f.label)} · {copy(variant.label)}
                      {stage === 1 ? ' × ' + line.units : ''}
                    </p>
                    {stage === 0 && (
                      <div>
                        <Stepper
                          labels={
                            copy.en
                              ? {
                                  decrease: 'Decrease ' + name + copy('数量'),
                                  increase: 'Increase ' + name + copy('数量'),
                                }
                              : undefined
                          }
                          label={name + copy('数量')}
                          min={1}
                          max={9}
                          value={line.units}
                          onValueChange={(n) => update(setUnits(bag, line, n))}
                        />
                        <button
                          className="au-remove"
                          aria-label={copy('移除') + name}
                          onClick={() => update(setUnits(bag, line, 0))}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
        {stage === 1 && (
          <div className="au-delivery" key="delivery">
            <h3 ref={stepTitle} tabIndex={-1}>
              {copy('选择配送方式')}
            </h3>
            {shipping.map(({ label, details, fee, icon: Icon }, i) => (
              <button key={label} aria-pressed={shippingIndex === i} onClick={() => ship(i)}>
                <Icon size={20} />
                <span>
                  <b>{copy(label)}</b>
                  <small>{copy(details)}</small>
                </span>
                {fee ? '¥' + fee : copy('免费')}
              </button>
            ))}
            <p>{copy('仅演示订单流程，无需地址，不会扣款或发货。')}</p>
          </div>
        )}
        {stage === 2 && receipt && (
          <div className="au-success" key="done">
            <div className="au-check">
              <Check size={35} />
            </div>
            <h3 role="status" ref={stepTitle} tabIndex={-1}>
              {copy('模拟订单已完成')}
            </h3>
            <p>
              {receipt.count} {copy.en && receipt.count === 1 ? 'item ·' : copy('件商品 ·')}{' '}
              <Money amount={receipt.total} /> · {copy(delivery.label)}
              <br />
              {copy('本次体验没有产生真实订单。')}
            </p>
            <b>{rating ? copy('感谢你的评分') : copy('为本次购物体验评分')}</b>
            <Rating
              formatLabel={(n) => n + (n === 1 ? copy(' 星评分') : copy(' 星'))}
              label={copy('购物体验评分')}
              value={rating}
              onValueChange={rate}
            />
          </div>
        )}
      </Sheet>
    </div>
  )
}
