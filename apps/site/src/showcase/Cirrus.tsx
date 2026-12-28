import { useState } from 'react'
import {
  Cloud,
  CloudRain,
  CloudSun,
  Sun,
  Moon,
  Snowflake,
  Wind,
  Sunset,
  Thermometer,
  Bookmark,
  Plus,
  Check,
  X,
  MapPin,
  Cloudy,
} from 'lucide-react'
import { Sky, SunPath, WindRose, RangeBrush, Button, Dialog } from 'luma-kit-react'
import { useEnglish, useNotice } from '../shared'
import { useSaved } from './storage'
import {
  places,
  time,
  names,
  forecast,
  identifier,
  isPlan,
  meanInRange,
  type WindowPlan,
} from './forecasts'
import './cirrus.css'
const icons = { rain: CloudRain, cloudy: Cloudy, clear: Sun, snow: Snowflake }
export default function Cirrus() {
  const en = useEnglish(),
    k = Number(en),
    notice = useNotice()
  const [plans, store] = useSaved<WindowPlan[]>('cirrus', [], isPlan)
  const [plan, set] = useState<WindowPlan>({ place: 0, day: 0, range: [15, 19] })
  const [hour, scrub] = useState(17.25),
    [metric, unit] = useState(true),
    [bearing, turn] = useState(1)
  const [open, show] = useState(false)
  const days = en ? ['Today', 'Tomorrow', 'Day 3'] : ['今天', '明天', '后天']
  const directions = en
    ? ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
    : ['北', '东北', '东', '东南', '南', '西南', '西', '西北']
  const { place, day, range } = plan,
    p = places[place]
  const { condition, temperatures, wind, probability } = forecast(place, day)
  const temp = (n: number) => Math.round(metric ? n : 32 + n * 1.8) + '°'
  const text = (value: WindowPlan) => value.range.map(time).join(' – ')
  const active = plans.some((i) => identifier(i) === identifier(plan))
  const night = hour < p.rise || hour > p.set
  const Icon = night && condition === 'clear' ? Moon : icons[condition]
  const label = en ? 'Saved windows' : '收藏时段'
  const heading = en ? 'Daylight' : '日照轨迹'
  const windLabel = en ? 'Wind by direction' : '分向风速'
  const speed = (n: number) => (metric ? n + ' km/h' : Math.round(n * 0.62137) + ' mph')

  function save() {
    if (active || plans.length === 12) {
      show(true)
      return
    }
    store([plan, ...plans])
    notice(en ? 'Time window saved' : '已收藏时段')
  }
  return (
    <div className="ci-app">
      <header>
        <h1>
          <CloudSun size={30} /> Cirrus
        </h1>
        <div className="ci-places" role="group" aria-label={en ? 'Location' : '地点'}>
          {places.map((city, i) => (
            <button key={i} aria-pressed={i === place} onClick={() => set({ ...plan, place: i })}>
              {i === place && <MapPin size={14} />}
              {city.name[k]}
            </button>
          ))}
        </div>
        <div className="ci-tools">
          <button
            onClick={() => unit((b) => !b)}
            aria-label={(en ? 'Temperature unit' : '温度单位') + (metric ? ' °C' : ' °F')}
          >
            {metric ? '°C' : '°F'}
          </button>
          <button onClick={() => show(true)} aria-label={label + ' ' + plans.length}>
            <Bookmark size={16} />
            {plans.length}
          </button>
        </div>
      </header>
      <div className="ci-body">
        <section className="ci-hero" data-night={night} data-scene={p.scene}>
          <Sky key={place} hour={hour} scene={p.scene} weather={condition} />
          <div className="ci-copy">
            <span>{p.coords}</span>
            <h2>{p.name[k]}</h2>
            <strong>{temp(temperatures[Math.round(hour)])}</strong>
            <div>
              <Icon size={22} />
              {names[condition][k]}
              <i /> ↑ {temp(Math.max(...temperatures))}　↓ {temp(Math.min(...temperatures))}
            </div>
          </div>
          <div className="ci-days">
            {days.map((dayName, i) => {
              const data = forecast(place, i),
                Symbol = icons[data.condition]
              return (
                <button key={i} onClick={() => set({ ...plan, day: i })} aria-pressed={i === day}>
                  <Symbol size={22} />
                  <span>
                    {dayName}
                    <strong>
                      {temp(Math.min(...data.temperatures))} / {temp(Math.max(...data.temperatures))}
                    </strong>
                  </span>
                </button>
              )
            })}
          </div>
          <div className="ci-time">
            <b>{time(hour)}</b>
            <span>
              <Cloud size={15} /> {en ? 'Precipitation' : '降水概率'} {probability}%
            </span>
          </div>
        </section>
        <div className="ci-cards">
          <section>
            <div className="ci-title">
              <h3>
                <Sunset size={18} />
                {heading}
              </h3>
              <b>{time(hour)}</b>
            </div>
            <SunPath value={hour} onValueChange={scrub} label={heading} sunrise={p.rise} sunset={p.set} />
          </section>
          <section>
            <div className="ci-title">
              <h3>
                <Wind size={18} />
                {windLabel}
              </h3>
              <b>
                {directions[bearing]} · {speed(wind[bearing])}
              </b>
            </div>
            <WindRose
              label={windLabel}
              data={wind}
              labels={directions}
              accent="#347d9e"
              value={bearing}
              onValueChange={turn}
              formatValue={(i, n) => directions[i] + ' ' + speed(n)}
            />
          </section>
          <section className="ci-range">
            <div className="ci-title">
              <h3>
                <Thermometer size={18} />
                {en ? 'Time window' : '出行时段'}
              </h3>
              <b>{text(plan)}</b>
            </div>
            <RangeBrush
              data={temperatures}
              value={range}
              labels={en ? ['Start hour', 'End hour'] : ['起始小时', '结束小时']}
              formatValue={(n) => time(n) + ' · ' + temp(temperatures[n])}
              accent="#377c9c"
              onValueChange={(r) => set({ ...plan, range: r })}
            />
            <div className="ci-save">
              <span>
                {en ? 'Mean' : '平均气温'} <b>{temp(meanInRange(temperatures, range))}</b>
              </span>
              <Button variant="solid" size="sm" pill onClick={save}>
                {active ? <Check size={14} /> : <Plus size={14} />}
                {active || plans.length === 12 ? label : en ? 'Save window' : '收藏此时段'}
              </Button>
            </div>
          </section>
        </div>
        <p>
          {en
            ? 'Illustrative weather · Times are local to each landscape.'
            : '模拟天气数据 · 时刻均为场景当地时间'}
        </p>
      </div>
      <Dialog title={label} open={open} onOpenChange={show} closeLabel={en ? 'Close' : '关闭'}>
        <div className="ci-list">
          {!plans.length && (
            <p>
              {en
                ? 'Select a range on the temperature chart and save it here.'
                : '在温度曲线上框选并收藏时段，就能在这里对比。'}
            </p>
          )}
          {plans.map((item) => {
            const data = forecast(item.place, item.day)
            return (
              <div key={identifier(item)}>
                <button
                  onClick={() => {
                    set(item)
                    scrub((item.range[0] + item.range[1]) / 2)
                    show(false)
                  }}
                >
                  <Sky
                    scene={places[item.place].scene}
                    hour={item.range[0]}
                    weather={data.condition}
                    paused
                  />
                  <span>
                    <b>
                      {places[item.place].name[k]} · {days[item.day]}
                    </b>
                    <small>
                      {text(item)} · {temp(meanInRange(data.temperatures, item.range))}
                    </small>
                  </span>
                </button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={(en ? 'Remove ' : '移除 ') + text(item)}
                  onClick={() => store(plans.filter((x) => identifier(x) !== identifier(item)))}
                >
                  <X size={16} />
                </Button>
              </div>
            )
          })}
        </div>
      </Dialog>
    </div>
  )
}
