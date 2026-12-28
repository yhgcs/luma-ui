import { useState } from 'react'
import {
  Sankey,
  DonutChart,
  DataTable,
  Combobox,
  Slider,
  Switch,
  Button,
  Dialog,
  RollingNumber,
} from 'luma-kit-react'
import {
  ArrowDownToLine,
  ArrowUpRight,
  BatteryCharging,
  Sun,
  PlugZap,
  SlidersHorizontal,
  RotateCcw,
  Zap,
} from 'lucide-react'
import { useSaved } from './storage'
import { useEnglish, useNotice } from '../shared'
import { setup, simulate, scenarios, sources, devices, isEnergy, csv, type Energy } from './energy'
import './grid.css'

export default function Grid() {
  const en = useEnglish(),
    k = Number(en),
    notice = useNotice()
  const [data, save] = useSaved<Energy>('grid', setup(0), isEnergy)
  const [selected, select] = useState(''),
    [edit, change] = useState<number | null>(null)
  const { links, rows, available, total, cost, share } = simulate(data, en)
  const id = rows.find((r) => r.id === selected && r.value)?.id ?? rows.find((r) => r.value)?.id ?? ''
  const [flow, point] = useState(''),
    line = links.find((l) => l.id === flow) ?? links[0]
  const label = en ? 'Energy flow' : '能量流向',
    usage = en ? 'Consumption' : '设备用电',
    report = en ? 'Export CSV' : '导出 CSV'
  const settings = en ? 'Supply settings' : '供给设置',
    duration = en ? 'Hours per day' : '每日运行时间'
  const scenario = en ? 'Scenario' : '模拟场景',
    device = en ? 'Device' : '设备'
  const qty = (n: number) => Number(n.toFixed(2)) + ' kWh'
  function setHours(i: number, n: number) {
    save({ ...data, hours: data.hours.map((h, j) => (i === j ? n : h)) })
  }
  function apply(mode: number) {
    save(setup(mode, data.rate))
    select('')
    point('')
  }
  function download() {
    const url = URL.createObjectURL(new Blob([csv(data, en)], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.download = 'Gridline.csv'
    a.href = url
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
    notice(en ? 'CSV ready' : '报表已生成')
  }
  return (
    <div className="gr-app">
      <header>
        <h1>
          <span>
            <Zap size={18} fill="currentColor" />
          </span>
          Gridline
        </h1>
        <span>
          <i />
          {en ? 'Simulation' : '模拟运行'}
        </span>
        <Button size="sm" variant="solid" onClick={download}>
          <ArrowDownToLine size={16} />
          {report}
        </Button>
      </header>
      <div className="gr-shell">
        <div className="gr-bar">
          <h2>{en ? 'Energy overview' : '用能概览'}</h2>
          <div>
            <span>{scenario}</span>
            <Combobox
              label={scenario}
              items={scenarios.map((s, i) => ({ value: String(i), label: s.name[k] }))}
              emptyLabel={en ? 'No matches' : '暂无匹配'}
              value={String(data.mode)}
              onValueChange={(id) => apply(Number(id))}
            />
          </div>
        </div>
        <div className="gr-metrics">
          {[
            [en ? 'Daily demand' : '日用电量', total, 'kWh', PlugZap, 2],
            [en ? 'Off-grid share' : '自供占比', share, '%', BatteryCharging, 0],
            [en ? 'Grid power' : '外购电量', available[2], 'kWh', Zap, 2],
            [en ? 'Daily cost' : '日购电费用', cost, 'USD', ArrowUpRight, 2],
          ].map(([name, n, unit, Icon, precision]) => {
            const Symbol = Icon as typeof PlugZap
            return (
              <div key={String(name)}>
                <span>
                  <Symbol size={17} />
                  {String(name)}
                </span>
                <strong>
                  <RollingNumber value={Number(n)} decimals={Number(precision)} />{' '}
                  <small>{String(unit)}</small>
                </strong>
              </div>
            )
          })}
        </div>
        <div className="gr-layout">
          <section className="gr-flow">
            <h3>
              {label}
              <span>kWh</span>
            </h3>
            {line ? (
              <Sankey label={label} links={links} value={flow} onValueChange={point} formatValue={qty} />
            ) : (
              <p className="gr-empty">
                {en ? 'Turn on a device to see the flow.' : '请启用设备查看能量流向。'}
              </p>
            )}
            <div className="gr-foot">
              {flow && line ? (
                <button onClick={() => point('')}>
                  {line.source} → {line.target}　{qty(line.value)}　×
                </button>
              ) : (
                sources.map((s, i) => (
                  <span key={i}>
                    <i style={{ background: s.color }} />
                    {s.name[k]} <b>{Number(available[i].toFixed(2))}</b>
                  </span>
                ))
              )}
            </div>
          </section>
          <section className="gr-ratios">
            <h3>{usage}</h3>
            <div>
              <DonutChart
                label={usage}
                data={rows}
                value={id}
                onValueChange={select}
                formatValue={qty}
                thickness={15}
                center={
                  <>
                    <b>{total ? Math.round((rows[Number(id)].value / total) * 100) : 0}%</b>
                    <small>{id ? rows[Number(id)].label : '—'}</small>
                  </>
                }
              />
              <div className="gr-key">
                {rows.map((d) => (
                  <button
                    key={d.id}
                    disabled={!d.value}
                    aria-pressed={id === d.id}
                    onClick={() => select(d.id)}
                  >
                    <i style={{ background: d.color }} />
                    {d.label} <b>{Number(d.value.toFixed(2))}</b>
                  </button>
                ))}
              </div>
            </div>
          </section>
          <section className="gr-devices">
            <h3>
              {en ? 'Daily loads' : '设备清单'}
              <span>{data.hours.filter(Boolean).length} / 5</span>
            </h3>
            <DataTable
              label={en ? 'Device details' : '设备明细'}
              rows={rows}
              rowKey={(r) => r.id}
              columns={[
                {
                  key: 'name',
                  label: device,
                  value: (r) => r.label,
                  render: (r) => (
                    <button onClick={() => change(Number(r.id))}>
                      <i style={{ background: r.color }} />
                      {r.label}
                      <SlidersHorizontal size={13} />
                    </button>
                  ),
                },
                {
                  key: 'hours',
                  label: en ? 'Hours' : '时长',
                  value: (r) => r.hours,
                  render: (r) => r.hours + ' h',
                },
                { key: 'energy', label: 'kWh', value: (r) => r.value, align: 'end' },
                {
                  key: 'cost',
                  label: 'USD',
                  value: (r) => r.cost,
                  render: (r) => r.cost.toFixed(2),
                  align: 'end',
                },
                {
                  key: 'switch',
                  label: en ? 'On' : '开关',
                  value: (r) => Number(r.hours > 0),
                  sortable: false,
                  align: 'end',
                  render: (r) => (
                    <Switch
                      aria-label={r.label}
                      checked={r.hours > 0}
                      onCheckedChange={(on) =>
                        setHours(Number(r.id), on ? scenarios[data.mode].hours[Number(r.id)] || 4 : 0)
                      }
                    />
                  ),
                },
              ]}
            />
          </section>
          <section className="gr-settings">
            <h3>
              {settings}
              <button onClick={() => apply(data.mode)} aria-label={en ? 'Reset scenario' : '重置场景'}>
                <RotateCcw size={16} />
              </button>
            </h3>
            {(['solar', 'battery', 'rate'] as const).map((key, i) => {
              const Icon = [Sun, BatteryCharging, Zap][i],
                name = (
                  en
                    ? ['Solar capacity', 'Stored energy', 'Grid tariff']
                    : ['可用光伏', '可用储能', '电网单价']
                )[i]
              return (
                <div key={key}>
                  <div>
                    <Icon size={16} />
                    {name}
                    <b>{i === 2 ? '$' + (data.rate / 100).toFixed(2) + ' / kWh' : qty(data[key])}</b>
                  </div>
                  <Slider
                    aria-label={name}
                    min={0}
                    max={[60, 30, 80][i]}
                    value={data[key]}
                    onValueChange={(n) => save({ ...data, [key]: n })}
                  />
                </div>
              )
            })}
            <p>
              {en
                ? 'Simulation only. Solar and storage supply devices first. Only grid energy is billed.'
                : '模拟数据。光伏、储能优先按设备原序供电，仅计算电网购电费用。'}
            </p>
          </section>
        </div>
      </div>
      <Dialog
        open={edit !== null}
        title={edit !== null ? rows[edit].label : device}
        onOpenChange={(v) => {
          if (!v) change(null)
        }}
        closeLabel={en ? 'Close' : '关闭'}
      >
        {edit !== null && (
          <div className="gr-edit">
            <b>
              {duration}　{data.hours[edit]} h
            </b>
            <Slider
              aria-label={duration}
              min={0}
              max={24}
              value={data.hours[edit]}
              onValueChange={(n) => setHours(edit, n)}
            />
            <span>
              {devices[edit].power} W　·　{qty(rows[edit].value)}
            </span>
            <Button variant="solid" onClick={() => change(null)}>
              {en ? 'Done' : '完成'}
            </Button>
          </div>
        )}
      </Dialog>
    </div>
  )
}
