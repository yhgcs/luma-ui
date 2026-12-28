/**
 * Run npm run dev in another terminal. Record the live demos with Chromium and FFmpeg.
 * node scripts/record-demos.mjs [scene] [en|zh]
 */
import { chromium } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const destination = 'docs/demos'
const fps = 16
const base = process.env.LUMA_BASE || 'http://127.0.0.1:5173/'
const dimensions = {
  components: [1110, 604, 970],
  controls: [1110, 604, 970],
  journey: [824, 604, 800],
  planning: [824, 604, 800],
  halo: [1200, 820, 640],
  alto: [1200, 820, 680],
  forma: [1200, 890, 618],
  orbit: [1200, 890, 680],
  motion: [1110, 552, 1000],
  shop: [1200, 820, 660],
  studio: [1200, 820, 660],
  pulse: [1200, 920, 660],
  focus: [1200, 920, 660],
}
const groups = {
  components: ['CoverFlow', 'ColorWheel', 'SplitFlap', 'LevelFader', 'BezierEditor', 'TransformBox'],
  controls: ['PowerButton', 'XYPad', 'KineticType', 'GradientEditor', 'Scrubber', 'CommandPalette'],
  journey: ['RouteMap', 'WheelPicker', 'SeatMap', 'SlideConfirm'],
  planning: ['WeekStrip', 'BarChart', 'ReorderList', 'SwipeActions'],
  motion: ['TiltCard', 'ActivityRings', 'FlipCard', 'ImageCompare', 'Dial', 'CardStack'],
}

// Reframe running gallery previews. Keep their React trees, event handlers and motion intact.
function gallery(id) {
  const cards = groups[id]
  const height = id === 'motion' ? 248 : 274
  return `
  .site-header,.site-footer,.skip-link,.library > :not(.component-grid),.component:not(:has(:is(${cards.map((c) => '.sample-' + c).join(',')}))) {display:none}
  .library.shell {width:100%; max-width:none; padding:20px}
  .component-grid {grid-template-columns:repeat(${cards.length / 2},minmax(0,1fr));gap:16px; grid-template-rows:${height}px ${height}px}
  body{background:linear-gradient(123deg,#f0f3fa,#eff1f7 52%,#e9eff8)}
  .component .sample-area {background:transparent;min-height:0;padding:18px 20px 0;}
  .component,.component:hover,.component:focus-within {border:0;background:#fff;border-radius:24px;box-shadow:0 5px 12px #1b233108}
  .component>a {padding:0 0 16px;justify-content:center;height:40px;}
  .component>a h2{font-size:15px; font-weight:550;letter-spacing:-.02em; color:#575963}
  .component>a svg{display:none}
  .component>a h2 span{color:#6a7488;font-size:12px;display:inline;font-weight:480;margin-left:3px}
  ${cards.map((card, i) => '.component:has(.sample-' + card + '){order:' + i + '}').join('\n')}
`
}
const standalone = '.cs-view {--case-header:0px} .cs-bar {display:none}'

// Small visible touch point for the recorded mouse. No external media or service is used.
async function addPointer(page) {
  await page.evaluate(() => {
    const point = document.createElement('div')
    point.style.cssText =
      'position:fixed;inset:0 auto auto 0;width:18px;height:18px;background:#191d2ce0;box-shadow:0 1px 5px #08112066,0 0 0 6px #ffffff50;border:2px solid white;border-radius:50%;pointer-events:none;z-index:1000;opacity:0;transition:opacity .18s,scale .12s,box-shadow .18s'
    document.body.append(point)
    window.addEventListener('pointermove', (event) => {
      point.style.opacity = event.clientX < 1 ? '0' : '1'
      point.style.transform = `translate(${event.clientX - 9}px,${event.clientY - 9}px)`
    })
    window.addEventListener('pointerdown', () => {
      point.style.boxShadow = '0 1px 4px #08112066,0 0 0 10px #3482ff54'
      point.style.background = '#2779ed'
    })
    window.addEventListener('pointerup', () => {
      point.style.boxShadow = '0 1px 5px #08112066,0 0 0 6px #ffffff50'
      point.style.background = '#191d2ce0'
    })
  })
}

async function perform(page, dir, id) {
  let frame = 0
  const origin = Date.now()
  let current
  async function tick() {
    // Keep timer seconds aligned to encoded time even on slower capture devices.
    if (id === 'focus') await page.clock.setFixedTime(new Date(origin + Math.round((frame * 1000) / fps)))
    if (id === 'motion' && frame >= 80 && frame < 128 && frame % 6 === 2)
      await click('.lu-rings-core button')
    if (id === 'forma') await page.clock.runFor(Math.round(1000 / fps))
    const start = performance.now()
    const file = join(dir, String(frame++).padStart(4, '0') + '.png')
    await page.screenshot({ path: file, timeout: 8000 })
    const delay = 1000 / fps - (performance.now() - start)
    if (delay > 0) await page.waitForTimeout(delay)
  }
  async function hold(n) {
    for (let i = 0; i < n; i++) await tick()
  }
  async function move(selector, frames, x = 0.5, y = 0.5) {
    const box = await page.locator(selector).first().boundingBox()
    if (!box) throw Error('Not visible: ' + selector)
    const dest = { x: box.x + x * box.width, y: box.y + y * box.height }
    if (
      dest.x < 0 ||
      dest.y < 0 ||
      dest.x >= page.viewportSize().width ||
      dest.y >= page.viewportSize().height
    )
      throw Error('Outside viewport: ' + selector + ' ' + JSON.stringify(dest))
    const from = current ?? dest
    for (let i = 1; i <= frames; i++) {
      const progress = (1 - Math.cos((Math.PI * i) / frames)) * 0.5
      await page.mouse.move(from.x + (dest.x - from.x) * progress, from.y + (dest.y - from.y) * progress)
      await tick()
    }
    current = dest
  }
  async function press(selector, frames = 6, x = 0.5, y = 0.5) {
    await move(selector, frames, x, y)
    await page.mouse.down()
    await hold(2)
    await page.mouse.up()
    await tick()
  }
  async function release() {
    await page.mouse.up()
    await tick()
  }
  const click = (sel) =>
    page
      .locator(sel)
      .first()
      .evaluate((el) => el.click())
  await hold(5)
  async function drag(selector, points) {
    await move(selector, 6, ...points[0])
    await page.mouse.down()
    for (const [x, y, n = 8] of points.slice(1)) await move(selector, n, x, y)
    await release()
  }
  if (id === 'components') {
    const flap = '.sample-SplitFlap button'
    await drag('.lu-coverflow', [
      [0.67, 0.45],
      [0.32, 0.52],
    ])
    await move('.lu-wheel', 6, 0.14, 0.57)
    await page.mouse.down()
    for (let i = 0; i <= 20; i++) {
      const angle = Math.PI + i * 0.23
      await move('.lu-wheel', 1, 0.5 + 0.4 * Math.cos(angle), 0.5 + 0.4 * Math.sin(angle))
      if (i === 10) await click(flap)
    }
    await release()
    await press(flap, 5)
    await drag('.lu-transform', [
      [0.51, 0.5],
      [0.68, 0.33],
      [0.36, 0.66],
      [0.5, 0.5],
    ])
    await click(flap)
    await drag('.lu-curve', [
      [0.28, 0.35],
      [0.51, 0.73],
      [0.82, 0.8],
      [0.24, 0.18],
    ])
    await drag('.lu-fader:nth-child(2) .lu-fader-rail', [
      [0.5, 0.34],
      [0.5, 0.9],
      [0.5, 0.11],
      [0.5, 0.29, 4],
    ])
    await click(flap)
    await drag('.lu-coverflow', [
      [0.35, 0.4],
      [0.64, 0.49, 9],
    ])
  }
  if (id === 'controls') {
    await press('.lu-power', 3)
    await click('.sample-KineticType button')
    await drag('.lu-xy', [
      [0.25, 0.4],
      [0.77, 0.71],
      [0.7, 0.14],
      [0.25, 0.37],
    ])
    await press('.sample-KineticType button')
    await press('.sample-CommandPalette button')
    const input = page.getByRole('combobox')
    await input.waitFor()
    await hold(5)
    await input.fill(
      (await page.locator('html').getAttribute('lang')).startsWith('en') ? 'today' : '今日',
    )
    await hold(10)
    await input.press('Enter')
    await hold(4)
    await drag('.lu-ruler', [
      [0.78, 0.52],
      [0.16, 0.53, 12],
      [0.78, 0.52, 12],
    ])
    await click('.sample-KineticType button')
    await drag('.lu-stop-track', [
      [0.52, 0.49],
      [0.82, 0.52],
      [0.25, 0.47],
      [0.52, 0.52],
    ])
    await press('.lu-power')
  }
  if (id === 'journey') {
    await press('.lu-route button:first-of-type')
    await press('.lu-route button:last-of-type')
    await drag('.lu-picker', [
      [0.5, 0.8],
      [0.5, 0.2, 12],
    ])
    await press('.lu-seat-row:nth-child(2) button:nth-child(2)')
    await press('.lu-seat-row:nth-child(2) button:first-child')
    await press('.lu-seat-row:nth-child(3) button:first-child')
    await drag('.lu-slide button', [
      [0.09, 0.5],
      [0.51, 0.5],
    ])
    await hold(7)
    await drag('.lu-slide button', [
      [0.09, 0.5],
      [0.95, 0.5, 10],
    ])
    await hold(12)
    await press('.sample-SlideConfirm .lu-button')
  }
  if (id === 'planning') {
    await press('.lu-days-track button:nth-child(6)', 4)
    await press('.lu-days-header button:last-child')
    await hold(5)
    await press('.lu-bars button:nth-child(2)')
    await press('.lu-bars button:nth-child(7)')
    await drag('.lu-swipe-page', [
      [0.77, 0.47],
      [0.12, 0.5, 9],
    ])
    await hold(6)
    await press('.lu-action-tray button:first-child')
    await hold(5)
    await press('.sample-SwipeActions .lu-button')
    await move('.lu-reorder li:first-child .lu-reorder-handle', 6)
    await page.mouse.down()
    await move('.lu-reorder li:last-child', 12, 0.91, 0.91)
    await release()
    await hold(8)
    await press('.lu-days-header button:first-child')
  }
  if (id === 'motion') {
    const tilt = '.lu-tilt',
      stack = '.lu-stack-surface',
      dial = '.lu-dial',
      divider = '.lu-compare'
    const ring = '.lu-rings-core button'
    await move(tilt, 2, 0.12, 0.72)
    await move(tilt, 9, 0.84, 0.13)
    await move(tilt, 6, 0.87, 0.8)
    await press(ring, 6)
    await press('.lu-flip', 6)
    await move(stack, 8, 0.7, 0.52)
    await page.mouse.down()
    await move(stack, 6, 0.21, 0.48)
    await release()
    await click(ring)
    await move(dial, 8, 0.82, 0.22)
    await page.mouse.down()
    await move(dial, 6, 0.93, 0.65)
    await click(ring)
    await move(dial, 6, 0.53, 0.06)
    await move(dial, 5, 0.12, 0.36)
    await release()
    await move(divider, 6, 0.46, 0.5)
    await page.mouse.down()
    await move(divider, 9, 0.87, 0.5)
    await click('.lu-stack-actions button:last-child')
    await move(divider, 12, 0.15, 0.5)
    await click('.lu-flip')
    await move(divider, 8, 0.46, 0.5)
    await release()
    await move(dial, 6, 0.12, 0.36)
    await page.mouse.down()
    await move(dial, 5, 0.51, 0.04)
    await move(dial, 5, 0.82, 0.22)
    await release()
    await click('.lu-stack-actions button:last-child')
  }
  if (id === 'halo') {
    await press('.ha-actions button:last-child', 4)
    await hold(9)
    await drag('.ha-panel .lu-wheel', [
      [0.47, 0.2],
      [0.89, 0.65],
      [0.48, 0.91],
    ])
    await drag('.ha-panel .lu-xy', [
      [0.5, 0.42],
      [0.05, 0.76],
      [0.89, 0.24],
    ])
    await drag('.ha-panel .lu-fader-rail', [
      [0.45, 0.15],
      [0.5, 0.84],
      [0.5, 0.19],
    ])
    await press('.ha-actions button:first-child')
    await hold(7)
  }
  if (id === 'alto') {
    await press('.al-route .lu-route button:nth-of-type(2)')
    await drag('.al-wheels>div:last-child .lu-picker', [
      [0.5, 0.82],
      [0.5, 0.1, 9],
    ])
    await hold(6)
    await press('.lu-seat-row button:enabled')
    await press('.lu-seat-row button[aria-pressed=false]:enabled')
    await drag('.lu-slide button', [
      [0.09, 0.5],
      [0.94, 0.5, 12],
    ])
    await page.locator('dialog[open]').waitFor()
    await hold(18)
    await page.keyboard.press('Escape')
  }
  if (id === 'forma') {
    await drag('.lu-curve', [
      [0.31, 0.72],
      [0.6, 0.71],
      [0.66, 0.92],
    ])
    await press('.fo-templates button:nth-child(2)')
    await hold(7)
    await drag('.fo-stage', [
      [0.5, 0.46],
      [0.58, 0.58],
      [0.45, 0.4],
    ])
    await press('.fo-templates button:nth-child(3)')
    await hold(7)
    await drag('.lu-stop-track', [
      [0.33, 0.5],
      [0.08, 0.5],
      [0.51, 0.5],
    ])
    await press('.fo-templates button:first-child')
  }
  if (id === 'orbit') {
    await press('.lu-reorder li:nth-child(3) .lu-check')
    await hold(7)
    await move('.lu-reorder li:nth-child(4) .lu-reorder-handle', 5)
    await page.mouse.down()
    await move('.lu-reorder li:nth-child(2)', 10, 0.95, 0.15)
    await release()
    await drag('.lu-reorder li:nth-child(3) .lu-swipe-page', [
      [0.72, 0.41],
      [0.33, 0.51],
    ])
    await hold(7)
    await press('.or-find')
    await page.getByRole('combobox').waitFor()
    await hold(6)
    await page
      .getByRole('combobox')
      .fill((await page.locator('html').getAttribute('lang')).startsWith('en') ? 'design' : '设计')
    await hold(10)
    await page.keyboard.press('Escape')
    await hold(3)
    await press('.lu-bars button:nth-child(3)')
    await hold(6)
    await press('.or-heading button')
  }
  if (id === 'shop') {
    await press('.au-choice .lu-swatch:nth-child(2)', 4)
    await hold(8)
    await press('.au-choice .lu-swatch:nth-child(3)', 5)
    await hold(7)
    await press('.au-package button:last-child', 8)
    await press('.au-actions .lu-reaction', 7)
    await press('.au-actions .lu-magnetic', 7)
    await page.locator('dialog[open]').waitFor()
    await hold(17)
    await page.keyboard.press('Escape')
    await hold(6)
    await press('.au-choice .lu-swatch:first-child', 8)
  }
  if (id === 'studio') {
    const slider = '.le-frame .lu-compare'
    await press('.le-looks button:last-child', 4)
    await move(slider, 9, 0.43, 0.5)
    await page.mouse.down()
    await move(slider, 12, 0.9, 0.5)
    await move(slider, 15, 0.14, 0.5)
    await hold(3)
    await move(slider, 8, 0.43, 0.5)
    await release()
    await press('.le-looks button:nth-child(3)', 9)
    await hold(8)
    await press('.le-looks button:nth-child(2)', 4)
  }
  if (id === 'pulse') {
    const scale = '.pu-trend .lu-segmented button'
    await press(scale + ':last-child', 3)
    await hold(6)
    await press('.pu-legend button:last-child', 7)
    await move('.lu-trend-plot', 5, 0.84, 0.55)
    await page.mouse.down()
    await move('.lu-trend-plot', 16, 0.17, 0.5)
    await release()
    await hold(7)
    await press('.pu-legend button:first-child', 6)
    await press('.pu-today', 8)
    await press(scale + ':first-of-type', 6)
  }
  if (id === 'focus') {
    await press('.st-options [role=radio]:last-child', 3)
    await press('.st-start .lu-button', 5)
    await hold(12)
    await move('.lu-waveform', 8, 0.13, 0.46)
    await page.mouse.down()
    await move('.lu-waveform', 12, 0.68, 0.53)
    await release()
    await press('.st-player .lu-reaction', 6)
    await hold(8)
    await press('.st-start .lu-button', 8)
    await press('.st-options [role=radio]:first-of-type', 6)
  }
  await page.mouse.move(0, 0)
  await hold(10)
  return frame
}

async function record(browser, id, lang) {
  const [width, height, target] = dimensions[id]
  const name = id + '-' + lang
  const temp = await mkdtemp(join(tmpdir(), 'luma-film-'))
  const page = await browser.newPage({
    viewport: { width, height },
    locale: lang === 'en' ? 'en-US' : 'zh-CN',
    reducedMotion: 'no-preference',
  })
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', (err) => errors.push(err))
  try {
    if (id === 'focus') await page.clock.setFixedTime(new Date())
    if (id === 'orbit' || id === 'alto') await page.clock.setFixedTime(new Date(2026, 11, 28, 10))
    // Advance the timeline in equal intervals, even on a slow recorder.
    if (id === 'forma') {
      const time = Date.now()
      await page.clock.install({ time })
      await page.clock.pauseAt(new Date(time + 500))
    }
    await page.goto(base + '?lang=' + lang + '#/' + (groups[id] ? 'components' : 'examples/' + id), {
      waitUntil: 'networkidle',
    })
    if (id === 'forma') await page.clock.runFor(70)
    await page.addStyleTag({ content: groups[id] ? gallery(id) : standalone })
    if (id === 'studio') await page.locator('.le-frame canvas').first().waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(1000)
    await addPointer(page)
    const file = join(destination, name + '.gif')
    const poster = join(destination, name + '.webp')
    const frames = await perform(page, temp, id)
    if (errors.length) throw errors[0]
    const ffmpeg = (...args) =>
      execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' })
    const filter = 'scale=' + target + ':-2:flags=lanczos'
    ffmpeg(
      '-framerate',
      String(fps),
      '-i',
      join(temp, '%04d.png'),
      '-filter_complex',
      filter +
        ',split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=' +
        (id === 'halo' ? 2 : 4) +
        ':diff_mode=rectangle',
      '-loop',
      '0',
      file,
    )
    ffmpeg('-i', join(temp, '0000.png'), '-vf', filter, '-quality', '90', poster)
    console.log(name, frames, 'frames', Math.round((await stat(file)).size / 1024), 'KiB')
  } finally {
    await page.close()
    await rm(temp, { recursive: true, force: true })
  }
}
const [scene, locale] = process.argv.slice(2)
if ((scene && !Object.hasOwn(dimensions, scene)) || (locale && !['en', 'zh'].includes(locale)))
  throw Error('Invalid scene or language.')
await mkdir(destination, { recursive: true })
const browser = await chromium.launch({ args: ['--mute-audio'] })
try {
  for (const lang of locale ? [locale] : ['en', 'zh'])
    for (const id of scene ? [scene] : Object.keys(dimensions)) await record(browser, id, lang)
} finally {
  await browser.close()
}
