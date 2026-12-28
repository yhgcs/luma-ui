import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'

const target = resolve(process.argv[2] || 'test-results/previews')
await mkdir(target, { recursive: true })
const browser = await chromium.launch()
const cases = process.argv.slice(3)
const english = process.env.LUMA_LANG === 'en'
for (const spec of cases.length ? cases : ['home:1440:900', 'phone:390:844', 'laptop:1280:720']) {
  const [file, width, height, page = '', actions = '', scroll = '0'] = spec.split(':')
  const tab = await browser.newPage({
    viewport: { width: Number(width), height: Number(height) },
    deviceScaleFactor: 1,
    isMobile: Number(width) < 700,
    hasTouch: Number(width) < 700,
    locale: english ? 'en-US' : 'zh-CN',
    colorScheme: 'light',
  })
  tab.on('pageerror', (e) => console.error(file, e.message))
  tab.on('console', (msg) => {
    if (['error', 'warning'].includes(msg.type())) console.log(file, msg.text().slice(0, 360))
  })
  await tab.goto('http://127.0.0.1:5173/#/' + page, { waitUntil: 'networkidle' })
  for (const key of actions.split(',').filter(Boolean)) {
    if (key === 'full') continue
    if (key === 'search') await tab.keyboard.press('Control+k')
    else
      await tab
        .getByLabel(key, { exact: true })
        .or(tab.getByRole('button', { name: key, exact: true }))
        .first()
        .click({ timeout: 4000 })
  }
  if (+scroll) await tab.evaluate((y) => window.scrollTo(0, y), +scroll)
  await tab.waitForTimeout(800)
  await tab.screenshot({ path: target + '/' + file + '.png', fullPage: actions.includes('full') })
  console.log(
    file,
    await tab.title(),
    await tab.evaluate(() => [
      document.body.scrollWidth,
      document.body.scrollHeight,
      document.querySelector('.hero')?.getBoundingClientRect().height,
    ]),
  )
  await tab.close()
}
await browser.close()
