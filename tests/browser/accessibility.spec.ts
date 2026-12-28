import { test, expect, type Page } from '@playwright/test'
import type { AxeResults } from 'axe-core'
import { cases } from '../../apps/site/src/showcase/cases'
import { catalog } from '../../apps/site/src/catalog'

async function scan(page: Page) {
  return await page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (opts: unknown) => Promise<AxeResults> } }).axe
    const result = await axe.run({
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    })
    return result.violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])])
  })
}

function pageTitle(route: string, en = false) {
  if (route === 'examples/pulse') return en ? 'Activity overview' : '活动概览'
  return cases.find((c) => route === 'examples/' + c.id)?.brand
}

for (const language of ['zh', 'en']) {
  test(language + ' pages pass automated WCAG A/AA checks', async ({ page }) => {
    const en = language === 'en'
    test.setTimeout(90000)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/?lang=' + language)
    await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
    for (const theme of ['light', 'dark']) {
      if (theme === 'dark') await page.getByLabel(en ? 'Switch to dark mode' : '切换到深色模式').click()
      await expect(page.locator('html')).toHaveAttribute('data-luma-theme', theme)
      await page.evaluate(
        () =>
          new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
      )
      for (const route of [
        '',
        'components',
        'docs',
        'skill',
        'examples',
        ...cases.map((c) => 'examples/' + c.id),
        ...catalog.map((item) => 'components/' + item.id),
      ]) {
        await page.evaluate((r) => {
          location.hash = '#/' + r
        }, route)
        const item = catalog.find((entry) => 'components/' + entry.id === route)
        await expect(page.locator('h1')).toContainText(
          item?.name ??
            pageTitle(route, en) ??
            (
              {
                '': en ? 'Make interaction' : '让交互',
                examples: en ? 'Examples' : '页面案例',
                components: en ? 'Components' : '组件',
                docs: en ? 'Get started' : '快速开始',
                skill: 'Luma UI Skill',
              } as Record<string, string>
            )[route],
        )
        await page.evaluate(() => document.fonts.ready.then(() => true))
        const issues = await scan(page)
        expect.soft(issues, theme + ' / ' + (route || 'Home')).toEqual([])
      }
    }
  })
}

test('content fits narrow screens and tablet breakpoints', async ({ context, browserName }) => {
  test.setTimeout(120000)
  for (const width of browserName === 'chromium'
    ? [320, 360, 390, 768, 821, 1024, 1280]
    : [320, 375, 768, 1280]) {
    // Isolate each viewport. A single tab navigating hundreds of hash routes can hit
    // Firefox's history rate limit, and the next layout should start with a fresh scroll position.
    const page = await context.newPage()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    const routes = [
      '',
      'docs',
      'skill',
      'components',
      'examples',
      ...cases.map((c) => 'examples/' + c.id),
      ...(width === 320 || width === 375
        ? catalog.map((item) => 'components/' + item.id)
        : ['components/segmented']),
    ]
    for (const path of routes) {
      await page.evaluate(
        (route) =>
          new Promise<void>((resolve) => {
            location.hash = '#/' + route
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
          }),
        path,
      )
      const component = catalog.find((item) => path === 'components/' + item.id)
      if (component) await expect(page.locator('h1')).toContainText(component.name)
      if (path.startsWith('examples/')) await expect(page.locator('h1')).toContainText(pageTitle(path)!)
      if (path === 'examples')
        await expect(page.locator('.cs-visual:not(:empty)')).toHaveCount(cases.length)
      const issues = await page.evaluate(() => {
        const overflow = Array.from(
          document.querySelectorAll<HTMLElement>(
            '.sample-area, .widget, .inspector, .codebox, .skill-example, .lu-segmented, .lu-tabs, .cs-view, .st-time, .pu-panel, .le-inspect, .au-info',
          ),
        ).filter((el) => el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0)
        return [document.body.scrollWidth - innerWidth, ...overflow.map((el) => el.className)]
      })
      expect.soft(issues, width + 'px /' + path).toEqual([0])
    }
    await page.close()
  }
})

test('open sheets and dialogs remain readable, trap focus and restore their trigger', async ({
  page,
  browserName,
}) => {
  test.setTimeout(90000)
  await page.setViewportSize({ width: 360, height: 780 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/examples/shop')
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const dialog = page.getByRole('dialog')
  async function examine(context: string) {
    await expect(dialog).toBeVisible()
    // Browser chrome can receive Tab at either edge of a native modal. Background page controls must stay inert.
    await expect.poll(() => dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true)
    await page
      .locator('.cs-bar a, header a')
      .first()
      .evaluate((link: HTMLElement) => link.focus())
    await expect.poll(() => dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true)
    const sizes = await dialog.evaluate((el) =>
      Array.from(el.querySelectorAll('.lu-sheet-content,.lu-sheet-footer,.lu-dialog-content'))
        .filter((box) => box.scrollWidth > box.clientWidth + 1)
        .map((box) => box.className),
    )
    expect.soft(sizes, context + ' overflow').toEqual([])
    expect.soft(await scan(page), context).toEqual([])
  }
  async function open(name: string) {
    const trigger = button(name)
    await trigger.focus()
    await trigger.press('Enter')
    await expect(dialog).toBeVisible()
    if (name === '查看源码')
      await expect(dialog.locator('pre code')).toContainText('export default function')
    await examine(name)
    return async () => {
      await page.keyboard.press('Escape')
      await expect(dialog).toHaveCount(0)
      await expect(trigger).toBeFocused()
    }
  }
  async function checkOverlay(name: string) {
    const close = await open(name)
    await close()
  }
  await checkOverlay('查看源码')
  await checkOverlay('放大产品图')
  const close = await open('加入购物袋')
  await button('去结算').click()
  await expect(dialog.getByText('选择配送方式')).toBeFocused()
  // macOS WebKit includes buttons in sequential focus traversal with Option+Tab.
  await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab')
  await expect(dialog.getByRole('button', { name: /标准配送/ })).toBeFocused()
  await examine('结算')
  await button('提交模拟订单').click()
  await expect(dialog.getByRole('status')).toBeFocused()
  await examine('订单完成')
  await close()
  await page.evaluate(() => (location.hash = '#/examples/pulse'))
  await checkOverlay('记录训练')
  await checkOverlay('设置目标')
  await page.evaluate(() => (location.hash = '#/examples/focus'))
  await checkOverlay('打开播放列表')
  await checkOverlay('自定义时长')
  await checkOverlay('查看源码')
  await page.evaluate(() => (location.hash = '#/skill'))
  const dismiss = await open('调整目标')
  await page.getByRole('slider', { name: '目标分钟数' }).press('End')
  await dismiss()
  await expect(page.locator('.skill-reading')).toContainText('目标 45 分钟')
})

test('touch layouts keep photos above the grade controls and align fractional-size digits', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const widths = [320, 360, 390, 430, 610, 768, 920]
  await page.goto('/#/examples/studio')
  await page.locator('.le-frame canvas').first().waitFor()
  for (const width of widths) {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 844 })
    const gap = await page.evaluate(() => {
      scrollTo({ top: 0, behavior: 'instant' })
      const tray = document.querySelector('.le-tray')!.getBoundingClientRect()
      const tools = document.querySelector('.le-panel-head')!.getBoundingClientRect()
      return tools.top - tray.bottom
    })
    expect.soft(gap, 'photo tray gap at ' + width).toBeGreaterThanOrEqual(12)
    if (width > 610) continue
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
    await expect(page.locator('.le-frame')).toBeInViewport({ ratio: 0.98 })
    await expect(page.getByRole('slider', { name: '黑场' })).toBeInViewport({ ratio: 0.95 })
    const clear = await page.evaluate(() => {
      const rect = (selector: string) => document.querySelector(selector)!.getBoundingClientRect()
      return (
        rect('.cs-bar').bottom <= rect('.le-frame').top + 1 &&
        rect('.le-tray').bottom <= rect('.lu-range').top
      )
    })
    expect.soft(clear, 'image and bottom adjustment at ' + width).toBe(true)
  }

  for (const route of ['pulse', 'focus', 'shop']) {
    await page.evaluate((id) => (location.hash = '#/examples/' + id), route)
    await page
      .locator('.cs-view-' + route + ' .lu-number')
      .first()
      .waitFor()
    for (const width of [...widths, 1024, 1366]) {
      await page.setViewportSize({ width, height: 844 })
      const drift = await page.evaluate(() => {
        // Each strip contains three sets of ten glyphs. Its visual row must coincide
        // with the number announced by the screen reader, including in WebKit.
        return Math.max(
          ...Array.from(document.querySelectorAll('.lu-number')).flatMap((node) => {
            const text = node.querySelector('.lu-sr')!.textContent!.replace(/\D/g, '')
            return Array.from(node.querySelectorAll('.lu-digit')).map((el, i) => {
              const clip = el.getBoundingClientRect()
              const strip = el.firstElementChild!.getBoundingClientRect()
              if (!clip.height) return 0
              const target = clip.top - ((10 + Number(text[i])) * strip.height) / 30
              return Math.abs(strip.top - target)
            })
          }),
        )
      })
      expect.soft(drift, route + ' at ' + width + 'px').toBeLessThan(0.5)
    }
  }
})
