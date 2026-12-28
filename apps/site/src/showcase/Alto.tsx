import { useRef, useState } from 'react'
import { Button, Dialog, RouteMap, SeatMap, SlideConfirm, SplitFlap, WheelPicker } from 'luma-kit-react'
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Download,
  Ticket as TicketIcon,
  TrainFront,
} from 'lucide-react'
import { useEnglish, useNotice } from '../shared'
import { useSaved } from './storage'
import { Panorama } from './Panorama'
import {
  stations,
  departures,
  clock,
  number,
  rows,
  total,
  occupied,
  nextDates,
  validTickets,
  type Ticket,
} from './rail'
import './alto.css'

function SampleTicket({ ticket }: { ticket: Ticket }) {
  const en = useEnglish(),
    svg = useRef<SVGSVGElement>(null)
  const stop = stations[ticket.destination]
  const from = departures[ticket.departure]
  const warning = en ? 'DEMO  /  NOT VALID FOR TRAVEL' : '模拟车票  /  不可用于乘车'
  const origin = en ? 'Chur' : '库尔'
  const target = en ? stop.en : stop.zh
  function download() {
    if (!svg.current) return
    const blob = new Blob([new XMLSerializer().serializeToString(svg.current)], {
      type: 'image/svg+xml;charset=utf-8',
    })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'Alto-sample-' + ticket.id + '.svg'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  }
  return (
    <>
      <svg
        className="al-pass"
        viewBox="0 0 448 253"
        width="448"
        height="253"
        ref={svg}
        role="img"
        aria-label={[
          warning,
          origin,
          target,
          ticket.day,
          clock(from),
          number(ticket.departure),
          ticket.seats.join(', '),
          'CHF ' + total(ticket),
        ].join(' · ')}
        fontFamily="Helvetica Neue,Arial,PingFang SC,sans-serif"
      >
        <rect width="448" height="253" rx="16" fill="#e7eff0" />
        <path d="M0 16Q0 0 16 0H432Q448 0 448 16V46H0Z" fill="#173845" />
        <text x="22" y="31" fontWeight="bold" fontSize="24" fill="#fff">
          Alto
        </text>
        <text x="424" y="29" fontWeight="bold" fontSize="13" textAnchor="end" fill="#fff">
          {warning}
        </text>
        <g fill="#173845">
          <text x="23" y="81" fontSize="15">
            {ticket.day}　{number(ticket.departure)}
          </text>
          <text x="424" y="81" fontWeight="bold" fontSize="15" textAnchor="end">
            CHF {total(ticket)}
          </text>
          <text x="23" y="129" fontSize="32" fontWeight="bold">
            {origin}
          </text>
          <path d="M175 119H247L237 111M247 119L237 127" stroke="#c53918" strokeWidth="3" fill="none" />
          <text x="424" y="129" textAnchor="end" fontSize="32" fontWeight="bold">
            {target}
          </text>
          <text x="23" y="161" fontSize="18">
            {clock(from)}
          </text>
          <text x="424" y="161" textAnchor="end" fontSize="18">
            {clock(from + stop.minutes)}
          </text>
          <path d="M0 186H448" stroke="#afc2c5" strokeWidth="2" strokeDasharray="4 4" />
          <text x="23" y="223" fontWeight="bold" fontSize="16">
            {en ? 'Seats' : '座位'}　{ticket.seats.join(' · ')}
          </text>
          <text x="424" y="223" textAnchor="end" fontSize="13">
            {ticket.id}
          </text>
        </g>
      </svg>
      <Button variant="solid" onClick={download}>
        <Download size={16} />
        {en ? 'Download SVG' : '下载 SVG 样票'}
      </Button>
    </>
  )
}

export default function Alto() {
  const en = useEnglish(),
    notify = useNotice()
  const [tickets, save] = useSaved<Ticket[]>('alto-tickets', [], validTickets)
  const [dates] = useState(() => nextDates(new Date()))
  const [date, chooseDate] = useState(0)
  const [departure, chooseTime] = useState(2)
  const [destination, visit] = useState(3)
  const [seats, select] = useState<string[]>([])
  const [view, open] = useState<'all' | 'pass' | 'remove'>()
  const [current, show] = useState<string>()
  const ticket = tickets.find((t) => t.id === current)
  const day = dates[date].key
  const from = departures[departure]
  const stop = stations[destination]
  const unavailable = occupied(tickets, day, departure)
  const origin = en ? 'Chur' : '库尔'
  const arrival = en ? stop.en : stop.zh
  const times = en ? 'Departure time' : '发车时间'
  const travelDate = en ? 'Travel date' : '出行日期'
  const seatLabel = en ? 'Select seats' : '选择座位'
  const journeys = en ? 'My tickets' : '我的车票'
  const remove = en ? 'Cancel ticket' : '取消车票'
  const warning = en
    ? 'Simulation only. No payment or real travel.'
    : '仅为模拟体验，不收取费用，样票不可乘车。'
  const fmt = new Intl.DateTimeFormat(en ? 'en-GB' : 'zh-CN', {
    month: 'short',
    day: 'numeric',
    weekday: 'short',
  })
  function book() {
    if (!seats.length || seats.some((s) => unavailable.includes(s))) return
    const created: Ticket = { id: 'AL-' + Date.now(), day, departure, destination, seats }
    save([created, ...tickets])
    show(created.id)
    select([])
    open('pass')
  }
  function cancelTicket() {
    save(tickets.filter((t) => t.id !== current))
    show(undefined)
    open('all')
    notify(en ? 'Ticket canceled. Seats released.' : '车票已取消，座位已释放')
  }
  return (
    <div className="al-app">
      <div className="al-shell">
        <header className="al-top">
          <h1>
            <i>
              <TrainFront size={23} />
            </i>
            Alto
          </h1>
          <button onClick={() => open('all')}>
            <TicketIcon size={18} />
            {journeys}
            {!!tickets.length && <b>{tickets.length}</b>}
          </button>
        </header>
        <div className="al-paper">
          <section className="al-hero">
            <Panorama time={departure} station={destination} />
            <div>
              <span>{en ? 'PANORAMA EXPRESS' : '全景特快列车'}</span>
              <h2>{en ? 'Alpine line' : '阿尔卑斯线'}</h2>
              <p>
                {origin}
                <ArrowRight size={20} />
                {arrival}
              </p>
            </div>
          </section>
          <div className="al-grid">
            <section className="al-route">
              <h3>{en ? 'Choose a destination' : '选择目的地'}</h3>
              <RouteMap
                label={en ? 'Stations from Chur' : '从库尔出发的沿途车站'}
                stops={stations.map((s) => (en ? s.en : s.zh))}
                index={destination}
                onIndexChange={visit}
                color="#d63718"
              />
              <div className="al-wheels">
                <div>
                  <h3>{travelDate}</h3>
                  <WheelPicker
                    label={travelDate}
                    items={dates.map((d) => fmt.format(d.date))}
                    index={date}
                    rows={3}
                    itemHeight={37}
                    onIndexChange={(i) => {
                      if (i !== date) select([])
                      chooseDate(i)
                    }}
                  />
                </div>
                <div>
                  <h3>{times}</h3>
                  <WheelPicker
                    label={times}
                    items={departures.map(clock)}
                    index={departure}
                    rows={3}
                    itemHeight={37}
                    onIndexChange={(i) => {
                      if (i !== departure) select([])
                      chooseTime(i)
                    }}
                  />
                </div>
              </div>
            </section>
            <section className="al-car">
              <h3>
                {seatLabel}
                <span>{en ? 'Up to 4' : '最多 4 席'}</span>
              </h3>
              <SeatMap
                label={seatLabel}
                rows={rows}
                unavailable={unavailable}
                limit={4}
                value={seats}
                onValueChange={select}
              />
              <div className="al-legend">
                <span>{en ? 'Free' : '可选'}</span>
                <span>{en ? 'Selected' : '已选'}</span>
                <span>{en ? 'Taken' : '已占'}</span>
              </div>
            </section>
            <section className="al-summary">
              <div className="al-date">
                <CalendarDays size={16} />
                {day}
                <b>{number(departure)}</b>
              </div>
              <div className="al-clock">
                <div>
                  <strong>{origin}</strong>
                  <SplitFlap size={20} text={clock(from)} />
                </div>
                <ArrowRight size={17} />
                <div>
                  <strong>{arrival}</strong>
                  <SplitFlap size={20} text={clock(from + stop.minutes)} />
                </div>
              </div>
              <div className="al-seats">
                <span>{en ? 'Seats' : '座位'}</span>
                <b>{seats.join(' · ') || (en ? 'None selected' : '待选择')}</b>
              </div>
              <div className="al-price">
                <span>
                  {seats.length} × CHF {stop.fare}
                </span>
                <strong aria-live="polite">CHF {total({ destination, seats })}</strong>
              </div>
              <SlideConfirm
                key={[day, departure, destination, ...seats].join('/')}
                label={
                  seats.length
                    ? en
                      ? 'Slide to book'
                      : '滑动确认订票'
                    : en
                      ? 'Choose a seat'
                      : '请先选择座位'
                }
                disabled={!seats.length}
                confirmLabel={en ? 'Tap to book' : '再次点击订票'}
                successLabel={en ? 'Booked' : '已出票'}
                onConfirmedChange={book}
              />
              <small>{warning}</small>
            </section>
          </div>
        </div>
      </div>
      <Dialog
        closeLabel={en ? 'Close' : '关闭'}
        title={
          view === 'all'
            ? journeys
            : view === 'remove'
              ? en
                ? 'Cancel this ticket?'
                : '取消这张样票？'
              : en
                ? 'Sample ticket'
                : '模拟车票'
        }
        description={
          view === 'remove' ? (en ? 'The seats will be released.' : '所选座位将被释放。') : warning
        }
        open={!!view}
        onOpenChange={(v) => {
          if (!v) open(undefined)
        }}
      >
        {view === 'all' && (
          <div className="al-list">
            {tickets.length === 0 ? (
              <p>
                {en
                  ? 'No bookings yet. Pick a date and seat to try a journey.'
                  : '暂无车票，选好出行日期和座位即可模拟订票。'}
              </p>
            ) : (
              tickets.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    show(t.id)
                    open('pass')
                  }}
                >
                  <span>
                    <b>
                      {origin} → {en ? stations[t.destination].en : stations[t.destination].zh}
                    </b>
                    <small>
                      {t.day} · {clock(departures[t.departure])} · {t.seats.join(' ')}
                    </small>
                  </span>
                  <ChevronRight size={17} />
                </button>
              ))
            )}
            <Button onClick={() => open(undefined)} variant="secondary">
              {en ? 'Back to booking' : '返回订票'}
            </Button>
          </div>
        )}
        {ticket && view === 'pass' && (
          <div className="al-ticket">
            <SampleTicket ticket={ticket} />
            <div>
              <Button variant="ghost" onClick={() => open('remove')}>
                {remove}
              </Button>
              <Button variant="secondary" onClick={() => open('all')}>
                {journeys}
              </Button>
            </div>
          </div>
        )}
        {ticket && view === 'remove' && (
          <div className="al-cancel">
            <Button variant="secondary" onClick={() => open('pass')}>
              {en ? 'Keep ticket' : '保留车票'}
            </Button>
            <Button variant="danger" onClick={cancelTicket}>
              {en ? 'Confirm cancellation' : '确认取消'}
            </Button>
          </div>
        )}
      </Dialog>
    </div>
  )
}
