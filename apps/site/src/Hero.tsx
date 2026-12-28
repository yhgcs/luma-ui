import { useT } from './i18n'
import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent } from 'react'
import {
  ArrowRight,
  ChevronRight,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Sparkles,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Heart,
} from 'lucide-react'
import { Calendar, Card, Dialog, Slider, Switch, Planet, Starfield, Sky, SunPath } from 'luma-kit-react'
import { Theme, VERSION, useNotice } from './shared'
import { catalog, additions } from './catalog'
import { sceneImage, trackSource } from './asset'

const scenes = [
  { name: '雪山晨曦', image: 'alpenglow' },
  { name: '晴日海岸', image: 'coast' },
  { name: '极光之夜', image: 'aurora' },
]
const tracks = [
  { title: 'First Light', audio: 'first', length: 30, cover: 'first' },
  { title: 'Blue Tide', audio: 'tide', length: 27, cover: 'coast' },
  { title: 'After Hours', audio: 'after', length: 32, cover: 'aurora' },
]

function time(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
}

function TransportIcon({ kind }: { kind: 'prev' | 'next' | 'play' | 'pause' }) {
  if (kind === 'pause')
    return (
      <svg width="31" height="31" aria-hidden="true" viewBox="0 0 32 32" fill="currentColor">
        <rect x="6" y="4" width="7" height="24" rx="2" />
        <rect x="19" y="4" width="7" height="24" rx="2" />
      </svg>
    )
  if (kind === 'play')
    return (
      <svg width="31" height="31" aria-hidden="true" viewBox="0 0 32 32" fill="currentColor">
        <path d="M7 6.2c0-2.2 1.9-3.3 3.9-2.2l17 9.8c1.9 1.1 1.9 3.3 0 4.4L10.9 28C9 29.1 7 28 7 25.8Z" />
      </svg>
    )
  return (
    <svg
      width="25"
      height="25"
      aria-hidden="true"
      viewBox="0 0 28 28"
      fill="currentColor"
      style={{ transform: kind === 'prev' ? 'rotate(180deg)' : undefined }}
    >
      <path d="M1.6 7.3c0-1.5 1.2-2.2 2.6-1.4l10.1 6.6V7.3c0-1.5 1.2-2.2 2.6-1.4L26.4 12.5c1.3.9 1.3 2.1 0 3l-9.5 6.6c-1.4.8-2.6.1-2.6-1.4v-5.2L4.2 22.1c-1.4.8-2.6.1-2.6-1.4Z" />
    </svg>
  )
}

function Player({ volume }: { volume: number }) {
  const t = useT()
  const audio = useRef<HTMLAudioElement>(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [likes, setLikes] = useState<string[]>(() => {
    try {
      const ids = JSON.parse(localStorage.getItem('luma-favorites') || '[]')
      return Array.isArray(ids) ? ids : []
    } catch {
      return []
    }
  })
  const notify = useNotice()
  const track = tracks[index]
  const liked = likes.includes(track.audio)
  function like() {
    const updated = liked ? likes.filter((item) => item !== track.audio) : [...likes, track.audio]
    setLikes(updated)
    try {
      localStorage.setItem('luma-favorites', JSON.stringify(updated))
    } catch {
      /* session only */
    }
    notify(liked ? t('已取消收藏') : t('已收藏到此浏览器'))
  }
  useEffect(() => {
    if (audio.current) {
      audio.current.volume = volume / 100
      audio.current.muted = !volume
    }
  }, [volume, index])
  function play() {
    const element = audio.current
    if (!element) return
    void element.play().catch((error) => {
      if (error.name !== 'AbortError') notify(t('播放失败，请检查浏览器音频权限或资源'))
    })
  }
  function change(direction: number) {
    const next = (index + direction + tracks.length) % tracks.length
    const resume = !!audio.current && !audio.current.paused
    setIndex(next)
    setElapsed(0)
    if (audio.current) {
      audio.current.src = trackSource(tracks[next].audio)
      if (resume) play()
    }
  }
  return (
    <Card
      variant="glass"
      className={'widget music' + (playing ? ' playing' : '')}
      role="group"
      aria-label={t('音乐播放器')}
    >
      <audio
        ref={audio}
        preload="metadata"
        src={trackSource(tracks[0].audio)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false)
          if (audio.current) audio.current.currentTime = 0
          setElapsed(0)
        }}
        onTimeUpdate={(e) => setElapsed(e.currentTarget.currentTime)}
      />
      <div className="song">
        <img
          key={track.cover}
          className={'artwork ' + track.cover}
          src={sceneImage(track.cover)}
          alt=""
          width="62"
          height="62"
        />
        <div className="song-label" aria-live="polite">
          <strong>{track.title}</strong>
          <span>
            Luma Sounds
            {playing && (
              <span className="level-bars" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
            )}
          </span>
        </div>
        <button
          type="button"
          className="icon-btn like"
          onClick={like}
          aria-pressed={liked}
          aria-label={liked ? t('取消收藏') : t('收藏歌曲')}
        >
          <Heart size={19} strokeWidth={1.9} fill={liked ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="scrub">
        <Slider
          aria-label={t('播放进度')}
          aria-valuetext={time(elapsed)}
          max={track.length}
          step={0.01}
          value={elapsed}
          onValueChange={(v) => {
            if (audio.current) audio.current.currentTime = v
            setElapsed(v)
          }}
        />
        <div className="song-time" aria-hidden="true">
          <span>{time(elapsed)}</span>
          <span>{time(track.length)}</span>
        </div>
      </div>
      <div className="transport">
        <button type="button" aria-label={t('上一首')} onClick={() => change(-1)}>
          <TransportIcon kind="prev" />
        </button>
        <button
          type="button"
          className="play"
          aria-label={playing ? t('暂停') : t('播放')}
          onClick={() => {
            if (playing) audio.current?.pause()
            else play()
          }}
        >
          <TransportIcon kind={playing ? 'pause' : 'play'} />
        </button>
        <button type="button" aria-label={t('下一首')} onClick={() => change(1)}>
          <TransportIcon kind="next" />
        </button>
      </div>
    </Card>
  )
}

export function Hero() {
  const t = useT()
  const { dark, toggle } = useContext(Theme)
  const [scene, setScene] = useState(dark ? 2 : 0)
  const [motion, setMotion] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [hour, setHour] = useState(17)
  const [shower, setShower] = useState(false)
  const [bright, setBright] = useState(76)
  const [volume, setVolume] = useState(45)
  const [expanded, expand] = useState(false)
  const [release, setRelease] = useState(false)
  const [slide, setSlide] = useState(1)
  const activeSlide = useRef(1)
  const hero = useRef<HTMLElement>(null)
  const gallery = useRef<HTMLDivElement>(null)
  const expandButton = useRef<HTMLButtonElement>(null)
  const oldVolume = useRef(45)
  const lightScene = useRef(0)
  const nightScene = useRef(2)
  const lastDark = useRef(dark)
  useEffect(() => {
    if (dark !== lastDark.current) {
      setScene(dark ? nightScene.current : lightScene.current)
      lastDark.current = dark
    }
  }, [dark])
  function choose(index: number) {
    const night = index === 2 || index === 3
    if (night) nightScene.current = index
    else lightScene.current = index
    if (dark !== night) toggle()
    setScene(index)
    if (index === 4) showSlide(2)
  }
  useEffect(() => {
    if (!expanded) return
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        expand(false)
        expandButton.current?.focus()
      }
    }
    const main = hero.current
    document.addEventListener('keydown', key)
    const other = [
      ...document.querySelectorAll<HTMLElement>(
        '#root > .skip-link,#root > header,#root > footer, main > :not(.hero)',
      ),
    ]
    other.forEach((el) => (el.inert = true))
    if (main) main.focus({ preventScroll: true })
    return () => {
      document.removeEventListener('keydown', key)
      other.forEach((el) => (el.inert = false))
    }
  }, [expanded])

  function showSlide(index: number, instant = false) {
    const el = gallery.current
    if (!el) return
    const panel = el.children[index] as HTMLElement
    if (el.scrollWidth > el.clientWidth && panel)
      el.scrollTo({
        left: panel.offsetLeft - (el.clientWidth - panel.offsetWidth) / 2,
        behavior: instant || !motion ? 'instant' : 'smooth',
      })
    activeSlide.current = index
    setSlide(index)
  }
  useLayoutEffect(() => {
    let width = 0
    function align() {
      // A collapsing browser toolbar only changes the height. Keep the current panel.
      if (width === window.innerWidth) return
      width = window.innerWidth
      showSlide(activeSlide.current, true)
    }
    align()
    window.addEventListener('resize', align)
    return () => window.removeEventListener('resize', align)
  }, [])

  function parallax(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== 'mouse' || !motion) return
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--drift-x', (0.5 - (e.clientX - rect.left) / rect.width) * 15 + 'px')
    el.style.setProperty('--drift-y', (0.5 - (e.clientY - rect.top) / rect.height) * 10 + 'px')
  }
  return (
    <>
      <section
        ref={hero}
        className={'hero' + (expanded ? ' expanded' : '') + (!motion ? ' still' : '')}
        aria-label={t('Luma UI 交互体验')}
        tabIndex={-1}
        onPointerMove={parallax}
        onPointerLeave={(e) => {
          e.currentTarget.style.removeProperty('--drift-x')
          e.currentTarget.style.removeProperty('--drift-y')
        }}
      >
        <div
          className="scenery"
          aria-hidden="true"
          style={{ '--brightness': 0.42 + bright * 0.00765 } as CSSProperties}
        >
          {scenes.map((item, i) => (
            <img
              key={item.image}
              className={i === scene ? 'active' : ''}
              fetchPriority={i === scene ? 'high' : 'low'}
              alt=""
              src={sceneImage(item.image)}
            />
          ))}
          {scene === 4 && (
            <Sky
              className="hero-daylight"
              hour={hour}
              paused={!motion}
              weather={shower ? 'rain' : 'clear'}
            />
          )}
          {scene === 3 && (
            <div className="hero-orbit">
              <Starfield count={1300} speed={0.44} paused={!motion} interactive={false} />
              <div>
                <Planet size={1560} surface="gas" label="Vesper" disabled defaultValue={24} />
              </div>
            </div>
          )}
        </div>
        <div className="hero-head">
          <button
            type="button"
            className="release"
            onClick={() => setRelease(true)}
            aria-label={'Luma UI v' + VERSION + t(' 查看版本更新')}
          >
            <span />
            Luma UI v{VERSION}
            <ChevronRight size={13} strokeWidth={2.1} />
          </button>
          <h1>
            {t('让交互，自然发生')}
            <span>{t.en ? '.' : '。'}</span>
          </h1>
          <p>{t('100 个开源 React 组件，20 个交互应用。')}</p>
          <div className="hero-actions">
            <a className="action solid" href="#/docs">
              {t('快速开始')}
              <ArrowRight size={18} strokeWidth={2.1} />
            </a>
            <a className="action frost" href="#/components">
              <LayoutGrid size={17} strokeWidth={1.9} />
              {t('浏览组件')}
            </a>
          </div>
        </div>
        <div
          className="stage"
          aria-label={t('交互组件')}
          ref={gallery}
          onScroll={(e) => {
            const rail = e.currentTarget
            if (rail.scrollWidth <= rail.clientWidth) return
            const mid = rail.scrollLeft + rail.clientWidth / 2
            const index = Array.from(rail.children).findIndex((item) => {
              const el = item as HTMLElement
              return el.offsetLeft <= mid && el.offsetLeft + el.offsetWidth >= mid
            })
            if (index >= 0) {
              activeSlide.current = index
              setSlide(index)
            }
          }}
        >
          <Card variant="glass" className="widget controls" role="group" aria-label={t('外观与声音')}>
            <Switch
              checked={motion}
              onCheckedChange={setMotion}
              tone="success"
              size="lg"
              label={
                <span>
                  <i className="setting-icon blue">
                    <Sparkles size={17} fill="currentColor" />
                  </i>
                  {t('动态效果')}
                </span>
              }
            />
            <Switch
              checked={dark}
              onCheckedChange={toggle}
              tone="success"
              size="lg"
              label={
                <span>
                  <i className="setting-icon purple">
                    <Moon size={17} fill="currentColor" />
                  </i>
                  {t('深色模式')}
                </span>
              }
            />
            <div className="control-line">
              <button
                className="icon-btn"
                type="button"
                aria-label={t('重置亮度')}
                title={t('重置亮度')}
                onClick={() => setBright(76)}
              >
                <Sun size={20} />
              </button>
              <Slider aria-label={t('背景亮度')} value={bright} onValueChange={setBright} />
            </div>
            <div className="control-line">
              <button
                className="icon-btn"
                type="button"
                aria-label={volume ? t('静音') : t('取消静音')}
                onClick={() => {
                  if (volume) oldVolume.current = volume
                  setVolume(volume ? 0 : oldVolume.current)
                }}
              >
                {volume ? <Volume2 size={19} fill="currentColor" /> : <VolumeX size={19} />}
              </button>
              <Slider aria-label={t('音量')} value={volume} onValueChange={setVolume} />
            </div>
          </Card>
          <Player volume={volume} />
          {scene === 4 ? (
            <Card variant="glass" className="widget daylight-card">
              <div>
                <strong>
                  {String(Math.floor(hour)).padStart(2, '0')}:{String((hour % 1) * 60).padStart(2, '0')}
                </strong>
                <Switch label={t('阵雨')} checked={shower} onCheckedChange={setShower} size="sm" />
              </div>
              <SunPath label={t('日照时刻')} value={hour} onValueChange={setHour} />
            </Card>
          ) : (
            <Card variant="glass" className="widget date">
              <Calendar locale={t.locale} />
            </Card>
          )}
        </div>
        <div className="slide-dots" role="group" aria-label={t('展示卡片')}>
          {[t('控制面板'), t('播放器'), scene === 4 ? t('日照时刻') : t('日历')].map((name, i) => (
            <button
              type="button"
              key={name}
              aria-label={t('展示') + name}
              aria-pressed={slide === i}
              onClick={() => showSlide(i)}
            />
          ))}
        </div>
        <div className="scene-dock" role="group" aria-label={t('场景切换')}>
          {scenes.map((item, i) => (
            <button
              key={item.image}
              type="button"
              onClick={() => choose(i)}
              title={t(item.name)}
              aria-pressed={scene === i}
              aria-label={t(item.name)}
            >
              <img src={sceneImage(item.image)} alt="" />
            </button>
          ))}
          <button
            type="button"
            className="hero-orbit-toggle"
            aria-pressed={scene === 3}
            aria-label={t('深空暮星')}
            title={t('深空暮星')}
            onClick={() => choose(3)}
          >
            <i />
          </button>
          <button
            type="button"
            className="hero-sky-toggle"
            aria-pressed={scene === 4}
            aria-label={t('海湾日照')}
            title={t('海湾日照')}
            onClick={() => choose(4)}
          >
            <i />
          </button>
          <span className="dock-divider" />
          <button
            ref={expandButton}
            type="button"
            aria-label={expanded ? t('退出沉浸模式') : t('沉浸体验')}
            title={expanded ? t('退出沉浸模式 · Esc') : t('沉浸体验')}
            onClick={() => expand(!expanded)}
          >
            {expanded ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
          </button>
        </div>
      </section>
      <Dialog
        open={release}
        closeLabel={t('关闭')}
        onOpenChange={setRelease}
        title={'Luma UI v' + VERSION}
        description={t('动效组件与页面案例')}
      >
        <ul className="release-list">
          <li>
            {catalog.length} {t('个 React 组件，带有类型声明和独立样式表。')}
          </li>
          <li>
            <a className="text-link" href="#/components?group=new">
              {t.en ? additions.size + ' new components' : `新增 ${additions.size} 个组件`}
            </a>
            {t('，包括光影天幕、分层透视、签名板、像素画布和桑基图。')}
          </li>
          <li>
            <a className="text-link" href="#/examples">
              {t('20 个完整页面案例')}
            </a>
            {t('，新增腕表、天气、明信片、像素动画、影展、能源和烘焙七个案例。')}
          </li>
          <li>{t('配套 Luma UI Skill 可随源码一起下载。')}</li>
        </ul>
      </Dialog>
    </>
  )
}
