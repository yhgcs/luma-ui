import { useCopy } from './copy'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import {
  Button,
  Dial,
  Dialog,
  Reaction,
  RollingNumber,
  Segmented,
  Sheet,
  Slider,
  Switch,
  Waveform,
} from 'luma-kit-react'
import {
  Check,
  Disc3,
  Equal,
  History,
  ListMusic,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Timer,
  Volume2,
  VolumeX,
  Clock3,
  AudioLines,
  Heart,
} from 'lucide-react'
import { sceneImage, trackSource } from '../asset'
import { useNotice } from '../shared'
import { useSaved, isFlag } from './storage'
import { records, secondsLabel } from './recordings'
import { makeClock, start, pause, tick, isSessions, isFavorites, type Session } from './timer'
import './focus.css'

const options = [
  { label: '25 分钟', value: '1500' },
  { label: '45 分钟', value: '2700' },
  { label: '10 秒体验', value: '10' },
]
function Vinyl({ cover, playing }: { cover: string; playing: boolean }) {
  return (
    <div className={'st-deck' + (playing ? ' st-spinning' : '')} aria-hidden="true">
      <div className="st-turntable">
        <div className="st-vinyl" />
        <div key={cover} className="st-sticker">
          <img alt="" src={sceneImage(cover)} />
        </div>
        <div className="st-spindle" />
      </div>
      <div className="st-arm">
        <svg viewBox="0 0 160 420" width="100%" height="100%" fill="none">
          <defs>
            <linearGradient id="st-metal">
              <stop stopColor="#4a505a" />
              <stop offset=".15" stopColor="#93979d" />
              <stop offset=".32" stopColor="#f6f5f4" />
              <stop offset=".58" stopColor="#939394" />
              <stop offset=".83" stopColor="#54545c" />
              <stop offset="1" stopColor="#929598" />
            </linearGradient>
            <path id="st-wire" d="M85 10V248Q85 275 68 295L30 340" />
          </defs>
          <use href="#st-wire" stroke="#050608" strokeWidth="18" />
          <use href="#st-wire" stroke="#a6a6aa" strokeWidth="14" />
          <use href="#st-wire" stroke="#454750" strokeWidth="10" />
          <use href="#st-wire" stroke="#d6d7d8" strokeWidth="5" transform="translate(-3)" />
          <rect x="57" y="3" width="56" height="52" rx="8" fill="url(#st-metal)" />
          <rect x="60" y="30" width="50" height="9" fill="#17171b" />
          <circle cx="85" cy="91" r="38" fill="#111216" stroke="#4f5056" strokeWidth="2" />
          <circle cx="85" cy="91" r="31" fill="#2a2b30" stroke="#090a0b" strokeWidth="5" />
          <circle cx="85" cy="91" r="21" fill="url(#st-metal)" />
          <circle cx="85" cy="91" r="8" stroke="#222" strokeWidth="4" />
          <g transform="translate(38 328) rotate(40)">
            <path d="M0 25h45v7H0" fill="url(#st-metal)" />
            <rect
              x="-16"
              y="0"
              width="32"
              height="60"
              rx="4"
              fill="#101116"
              stroke="#5b5c64"
              strokeWidth="2"
            />
            <rect x="-13" y="32" width="26" height="23" rx="2" fill="#cb5937" />
            <path d="M0 39v9" stroke="white" strokeWidth="2" />
          </g>
        </svg>
      </div>
    </div>
  )
}

export default function Focus() {
  const copy = useCopy()
  const [trackIndex, choose] = useState(0)
  const [playing, started] = useState(false)
  const [time, progress] = useState(0)
  const [length, duration] = useState(records[0].length)
  const [volume, adjust] = useState(42)
  const [muted, mute] = useState(false)
  const [favoriteOnly, filter] = useState(false)
  const [queue, list] = useState(false)
  const [clock, update] = useState(() => makeClock(1500))
  const [custom, tune] = useState(false)
  const [minutes, dial] = useState(30)
  const [mode, setMode] = useState('1500')
  const [history, show] = useState(false)
  const [done, finish] = useState(false)
  const [linked, link] = useSaved('still-link', true, isFlag)
  const [likes, like] = useSaved<string[]>('still-favorites', [], isFavorites)
  const [sessions, remember] = useSaved<Session[]>('still-sessions', [], isSessions)
  const audio = useRef<HTMLAudioElement>(null)
  const completed = useRef(false)
  const notify = useNotice()
  const track = records[trackIndex]
  const liked = likes.includes(track.audio)
  const running = clock.deadline !== null
  const remaining = Math.ceil(clock.remaining / 1000)
  const today = new Date().toDateString()
  const recent = sessions.filter((s) => new Date(s.at).toDateString() === today)
  const totalMinutes = recent.reduce((sum, e) => sum + Math.floor(e.duration / 60), 0)
  const available = records.filter((t) => !favoriteOnly || likes.includes(t.audio))
  useEffect(() => {
    if (audio.current) {
      audio.current.volume = volume / 100
      audio.current.muted = muted || volume === 0
    }
  }, [volume, muted])
  useEffect(() => {
    const player = audio.current
    return () => player?.pause()
  }, [])
  useEffect(() => {
    if (!running) return
    const refresh = () => update((current) => tick(current, Date.now()))
    const id = window.setInterval(refresh, 200)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [running])
  useEffect(() => {
    if (clock.remaining > 0 || completed.current) return
    completed.current = true
    if (linked) audio.current?.pause()
    const at = Date.now()
    remember((previous) => [{ at, duration: clock.duration }, ...previous].slice(0, 100))
    finish(true)
  }, [clock.remaining, clock.duration, linked, remember])

  function play() {
    const player = audio.current
    if (!player) return
    void player.play().catch((e) => {
      if (e.name !== 'AbortError') notify(copy('播放失败，请检查浏览器音频权限'))
    })
  }
  function playPause() {
    if (audio.current?.paused) play()
    else audio.current?.pause()
  }
  function next(index: number, autoPlay = false) {
    const to = (index + records.length) % records.length
    const player = audio.current
    if (!player) return
    const resume = autoPlay || !player.paused
    if (to !== trackIndex) {
      player.src = trackSource(records[to].audio)
      choose(to)
      duration(records[to].length)
    } else player.currentTime = 0
    progress(0)
    if (resume) play()
  }
  function reset(seconds = clock.duration) {
    if (linked && running) audio.current?.pause()
    completed.current = false
    update(makeClock(seconds))
  }
  function toggle() {
    const now = Date.now()
    if (running) {
      update((current) => pause(current, now))
      if (linked) audio.current?.pause()
    } else {
      completed.current = false
      update((current) => start(current, now))
      if (linked) play()
    }
  }
  function editMinutes() {
    dial(mode === 'custom' ? clock.duration / 60 : 30)
    tune(true)
  }
  function setDuration(value: string) {
    if (value === 'custom') return editMinutes()
    setMode(value)
    reset(Number(value))
  }
  function saveMinutes() {
    setMode('custom')
    tune(false)
    reset(minutes * 60)
  }
  function silence() {
    if (!volume) {
      adjust(42)
      mute(false)
    } else mute(!muted)
  }
  return (
    <div className="st-app" style={{ '--st-glow': track.glow, '--st-base': track.ink } as CSSProperties}>
      <div className="st-backdrop" aria-hidden="true">
        {records.map((t) => (
          <img key={t.audio} src={sceneImage(t.cover)} alt="" data-active={track === t} />
        ))}
      </div>
      <audio
        ref={audio}
        preload="metadata"
        src={trackSource(records[0].audio)}
        onPlay={() => started(true)}
        onPause={() => started(false)}
        onTimeUpdate={(e) => progress(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          if (Number.isFinite(e.currentTarget.duration)) duration(e.currentTarget.duration)
        }}
        onEnded={() => next(trackIndex + 1, true)}
      />
      <div className="st-shell">
        <header className="st-top">
          <h1>
            <Disc3 size={27} />
            Still
          </h1>
          <div className="st-top-tools">
            <div className="st-level">
              <button onClick={silence} aria-label={muted || !volume ? copy('取消静音') : copy('静音')}>
                {muted || !volume ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <Slider
                aria-label={copy('播放音量')}
                value={muted ? 0 : volume}
                onValueChange={(n) => {
                  adjust(n)
                  mute(false)
                }}
              />
            </div>
            <button className="st-log" onClick={() => show(true)}>
              <History size={17} />
              <span>{copy('今日专注')}</span> {totalMinutes} {copy('分钟')}
            </button>
          </div>
        </header>

        <div className="st-space">
          <section className="st-music" aria-label={copy('黑胶播放器')}>
            <Vinyl cover={track.cover} playing={playing} />
            <div className="st-player">
              <div className="st-title">
                <Reaction
                  label={copy('收藏曲目')}
                  active={liked}
                  onActiveChange={(on) =>
                    like(on ? [...likes, track.audio] : likes.filter((id) => id !== track.audio))
                  }
                />
                <div key={track.audio}>
                  <h2>{track.title}</h2>
                  <p>{copy(track.name)} · Still Sessions</p>
                </div>
                <button
                  className="st-queue"
                  onClick={() => {
                    filter(false)
                    list(true)
                  }}
                  aria-label={copy('打开播放列表')}
                >
                  <ListMusic size={22} />
                </button>
              </div>
              <div className="st-wave">
                <span>{secondsLabel(time)}</span>
                <Waveform
                  height={43}
                  samples={track.wave}
                  label={copy('播放进度')}
                  value={time}
                  step={0.1}
                  max={length}
                  formatValue={secondsLabel}
                  onValueChange={(n) => {
                    if (audio.current) {
                      audio.current.currentTime = n
                      progress(n)
                    }
                  }}
                />
                <span>{secondsLabel(length)}</span>
              </div>
              <div className="st-transport">
                <button aria-label={copy('上一首')} onClick={() => next(trackIndex - 1)}>
                  <SkipBack fill="currentColor" size={21} />
                </button>
                <button
                  className="st-play"
                  aria-label={playing ? copy('暂停音乐') : copy('播放音乐')}
                  onClick={playPause}
                >
                  {playing ? (
                    <Pause fill="currentColor" size={23} />
                  ) : (
                    <Play fill="currentColor" size={22} />
                  )}
                </button>
                <button aria-label={copy('下一首')} onClick={() => next(trackIndex + 1)}>
                  <SkipForward fill="currentColor" size={21} />
                </button>
              </div>
            </div>
          </section>

          <section className="st-time" aria-label={copy('专注计时')}>
            <div className="st-mode">
              <Timer size={19} />
              <span>
                {running
                  ? copy('专注中')
                  : !remaining
                    ? copy('本轮已完成')
                    : clock.remaining < clock.duration * 1000
                      ? copy('计时已暂停')
                      : copy('专注计时')}
              </span>
            </div>
            <div
              className="st-count"
              role="timer"
              aria-label={Math.floor(remaining / 60) + copy(' 分 ') + (remaining % 60) + copy(' 秒')}
            >
              <RollingNumber value={Math.floor(remaining / 60)} minDigits={2} />
              <span aria-hidden="true">:</span>
              <RollingNumber value={remaining % 60} minDigits={2} />
            </div>
            <div className="st-meter" aria-hidden="true">
              <span style={{ transform: `scaleX(${1 - clock.remaining / clock.duration / 1000})` }} />
            </div>
            <div className="st-options">
              <Segmented
                label={copy('专注时长')}
                value={mode}
                options={(mode === 'custom'
                  ? [...options, { label: clock.duration / 60 + copy(' 分'), value: 'custom' }]
                  : options
                ).map((o) => ({ ...o, label: copy(o.label), disabled: running && o.value !== mode }))}
                onValueChange={setDuration}
              />
              <button
                disabled={running}
                aria-pressed={mode === 'custom'}
                className="st-custom"
                onClick={editMinutes}
                aria-label={mode === 'custom' ? copy('调整自定义时长') : copy('自定义时长')}
              >
                {mode === 'custom' ? copy('调整') : copy('自定义')}
              </button>
            </div>
            <div className="st-start">
              <Button variant="solid" size="lg" pill onClick={toggle}>
                {running ? (
                  <Pause size={18} fill="currentColor" />
                ) : (
                  <Play size={17} fill="currentColor" />
                )}
                {running
                  ? copy('暂停专注')
                  : !remaining
                    ? copy('再来一轮')
                    : clock.remaining < clock.duration * 1000
                      ? copy('继续专注')
                      : copy('开始专注')}
              </Button>
              <button aria-label={copy('重置计时')} onClick={() => reset()}>
                <RotateCcw size={20} />
              </button>
            </div>
            <Switch
              label={copy('音乐跟随计时')}
              size="sm"
              checked={linked}
              onCheckedChange={(value) => {
                link(value)
                if (running && value) play()
              }}
            />
          </section>
        </div>
      </div>

      <Dialog
        closeLabel={copy('关闭')}
        title={copy('自定义专注时长')}
        description={copy('拖动旋钮或按方向键调节，范围 1 到 90 分钟。')}
        open={custom}
        onOpenChange={tune}
        footer={
          <Button variant="solid" pill onClick={saveMinutes}>
            {copy('设为')} {minutes} {copy('分钟')}
          </Button>
        }
      >
        <div className="st-dial">
          <Dial
            label={copy('分钟数')}
            value={minutes}
            min={1}
            max={90}
            onValueChange={dial}
            size={203}
            formatValue={(n) => n + copy(' 分')}
          />
        </div>
      </Dialog>
      <Dialog
        closeLabel={copy('关闭')}
        title={clock.duration === 10 ? copy('体验完成') : copy('完成了一轮专注')}
        open={done}
        onOpenChange={finish}
        description={
          clock.duration === 10
            ? copy('10 秒体验已记入历史，不累计专注分钟数。')
            : copy('刚刚专注了 ') + clock.duration / 60 + copy(' 分钟，休息一下吧。')
        }
        footer={
          <Button
            pill
            variant="solid"
            onClick={() => {
              finish(false)
              reset()
            }}
          >
            <Check size={17} />
            {copy('完成')}
          </Button>
        }
      />
      <Sheet closeLabel={copy('关闭面板')} title={copy('播放列表')} open={queue} onOpenChange={list}>
        <Segmented
          label={copy('筛选曲目')}
          stretch
          value={favoriteOnly ? 'likes' : 'all'}
          options={[
            { label: copy('全部曲目'), value: 'all' },
            {
              label: (
                <>
                  <Heart size={15} /> {copy('已收藏')}
                </>
              ),
              value: 'likes',
            },
          ]}
          onValueChange={(v) => filter(v === 'likes')}
        />
        <div className="st-tracks">
          {available.map((t) => (
            <button
              type="button"
              key={t.audio}
              onClick={() => {
                next(records.indexOf(t), true)
                list(false)
              }}
              aria-pressed={t === track}
            >
              <img src={sceneImage(t.cover)} alt="" />
              <span>
                <b>{t.title}</b>
                <small>{copy(t.name)}</small>
              </span>
              {t === track && (playing ? <AudioLines size={20} /> : <Equal size={18} />)}
              {secondsLabel(t.length)}
            </button>
          ))}
          {!available.length && <p>{copy('在播放器中点亮爱心，喜欢的曲目就会出现在这里。')}</p>}
        </div>
      </Sheet>
      <Sheet
        closeLabel={copy('关闭面板')}
        title={copy('专注记录')}
        description={
          copy('今天已专注 ') + totalMinutes + copy(' 分钟。仅在此浏览器保留最近 100 次记录。')
        }
        open={history}
        onOpenChange={show}
      >
        <div className="st-records">
          {sessions.map((s) => (
            <div key={s.at}>
              <Clock3 size={18} />
              <span>
                {new Date(s.at).toLocaleString(copy.locale, {
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
              <b>{s.duration === 10 ? copy('10 秒体验') : s.duration / 60 + copy(' 分钟')}</b>
            </div>
          ))}
          {!sessions.length && <p>{copy('完成一次专注后，记录会显示在这里。')}</p>}
        </div>
      </Sheet>
    </div>
  )
}
