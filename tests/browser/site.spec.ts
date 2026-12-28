import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { unzipSync } from 'fflate'
import { catalog } from '../../apps/site/src/catalog'
import { version } from '../../packages/ui/package.json'

async function go(page: Page, path = '') {
  await page.goto('/#/' + path)
  await expect(page.getByRole('main')).toBeVisible()
}

test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => {
    throw new Error('Page error: ' + e.message)
  })
})

test('scenes, dark theme persistence, brightness and immersive mode', async ({ page }) => {
  await go(page)
  const hero = page.locator('.hero')
  await expect(hero.getByRole('gridcell', { selected: true })).toHaveCount(1)
  await expect(hero.getByRole('gridcell', { selected: true }).locator('button')).toHaveCSS(
    'background-color',
    /rgb\(/,
  )
  const title = await hero.locator('.lu-calendar-header span').innerText()
  await page.getByRole('button', { name: '下个月' }).click()
  await expect(hero.locator('.lu-calendar-header span')).not.toHaveText(title)
  await page.getByRole('button', { name: '回到今天' }).click()
  await expect(hero.locator('.lu-calendar-header span')).toHaveText(title)
  await page.getByLabel('背景亮度').press('Home')
  await expect(page.getByLabel('背景亮度')).toHaveValue('0')
  await page.getByRole('button', { name: '重置亮度' }).click()
  await expect(page.getByLabel('背景亮度')).toHaveValue('76')
  await page.getByText('动态效果', { exact: true }).click()
  await expect(hero).toHaveClass(/still/)
  await page.getByText('深色模式', { exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-luma-theme', 'dark')
  await expect(page.getByLabel('极光之夜', { exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-luma-theme', 'dark')
  await page.getByRole('button', { name: '晴日海岸' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-luma-theme', 'light')
  await page.getByRole('button', { name: '沉浸体验' }).click()
  await expect(page.locator('header')).toHaveJSProperty('inert', true)
  await expect(page.getByRole('button', { name: '退出沉浸模式' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('header')).toHaveJSProperty('inert', false)
  await expect(page.getByRole('button', { name: '沉浸体验' })).toBeFocused()
})

test('real audio plays, seeks, switches songs, pauses and remembers favorites', async ({ page }) => {
  await go(page)
  const audio = page.locator('audio')
  await expect(audio).toHaveJSProperty('paused', true)
  await page.getByRole('button', { name: '播放', exact: true }).click()
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime)).toBeGreaterThan(0.1)
  await page.getByLabel('播放进度').click({ position: { x: 100, y: 10 } })
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime)).toBeGreaterThan(3)
  await page.getByRole('button', { name: '下一首' }).click()
  await expect(page.getByText('Blue Tide')).toBeVisible()
  await expect(audio).toHaveJSProperty('paused', false)
  await page.getByRole('button', { name: '静音', exact: true }).click()
  await expect(audio).toHaveJSProperty('muted', true)
  await page.getByRole('button', { name: '取消静音' }).click()
  await expect(audio).toHaveJSProperty('muted', false)
  await page.getByRole('button', { name: '下一首' }).click()
  await expect(page.getByText('After Hours')).toBeVisible()
  await page.getByRole('button', { name: '暂停' }).click()
  await expect(audio).toHaveJSProperty('paused', true)
  await page.getByRole('button', { name: '下一首' }).click()
  await expect(page.locator('.music').getByText('First Light')).toBeVisible()
  await page.getByRole('button', { name: '收藏歌曲' }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: '取消收藏' })).toHaveAttribute('aria-pressed', 'true')
})

test('keyboard search has a focusable empty state and opens the right component', async ({ page }) => {
  await go(page)
  await page.keyboard.press('Control+k')
  const input = page.getByRole('combobox', { name: '搜索关键词' })
  await expect(input).toBeFocused()
  await input.fill('没有这个组件')
  await expect(page.getByText(/没有匹配/)).toBeVisible()
  await input.fill('开关')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#\/components\/switch$/)
  await page.getByRole('button', { name: '搜索组件' }).click()
  await input.press('ArrowDown')
  await expect(page.getByRole('listbox').getByRole('option', { selected: true })).toContainText(
    catalog[1].name,
  )
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('gallery controls are interactive, surrounding space links to details and Back preserves the filter', async ({
  page,
}) => {
  await go(page, 'components')
  const add = page.locator('.sample-Button button')
  await add.click()
  await expect(add).toHaveAttribute('aria-pressed', 'true')
  await page.getByText('接收通知', { exact: true }).click()
  await expect(page.getByRole('switch', { name: '接收通知' })).not.toBeChecked()
  const slider = page.getByRole('slider', { name: '音量' })
  await slider.click({ position: { x: 25, y: 10 } })
  await expect(slider).not.toHaveValue('60')
  await page.getByRole('radio', { name: '月', exact: true }).click()
  await expect(page.getByRole('radio', { name: '月', exact: true })).toBeChecked()
  await page.getByRole('tab', { name: '文件', exact: true }).click()
  await expect(page.getByRole('tabpanel')).toContainText('路线图.pdf')
  await page.getByRole('button', { name: '下个月' }).click()
  await page.getByRole('button', { name: '打开对话框' }).click()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: '显示轻提示' }).click()
  await expect(page.getByText('这是一条示例通知')).toBeVisible()
  await expect(page).toHaveURL(/#\/components$/)
  const detail = page.getByRole('link', { name: /Tooltip 文字提示/ })
  await detail.click()
  await expect(page.locator('h1')).toContainText('Tooltip')
  await page.goBack()
  await expect(detail).toBeInViewport()
  await expect(detail).toBeFocused()
  await page.getByRole('button', { name: '基础', exact: true }).click()
  const filter = page.getByLabel('筛选组件')
  await filter.fill('card')
  await expect(page.locator('.component')).toHaveCount(1)
  await page.locator('.component').click({ position: { x: 32, y: 32 } })
  await expect(page).toHaveURL(/#\/components\/card$/)
  await page.goBack()
  await expect(filter).toHaveValue('card')
  await expect(page.getByRole('button', { name: '基础', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.locator('.component')).toHaveCount(1)
})

test('filtering, live values, theme isolation and generated TSX', async ({
  page,
  browserName,
  context,
}) => {
  await go(page, 'components')
  await expect(page.locator('.component')).toHaveCount(catalog.length)
  await page.getByRole('button', { name: '表单', exact: true }).click()
  await page.getByLabel('筛选组件').fill('button')
  await expect(page.getByText('没找到匹配的组件')).toBeVisible()
  await page.getByRole('button', { name: '显示全部组件' }).click()
  await page.getByLabel('筛选组件').fill('slider')
  await page.getByRole('link', { name: /Slider 滑块/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Slider 滑块' })).toBeVisible()
  const preview = page.locator('.sample-area')
  await preview.getByRole('slider').press('ArrowRight')
  await expect(preview.locator('output')).toHaveText('61%')
  await page.getByLabel('初始值', { exact: true }).press('Home')
  await expect(preview.locator('output')).toHaveText('0%')
  await page.getByLabel('切换预览外观').click()
  await expect(preview).toHaveAttribute('data-luma-theme', 'dark')
  await expect(page.locator('html')).toHaveAttribute('data-luma-theme', 'light')
  if (browserName === 'chromium') {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.getByRole('button', { name: '复制预览链接' }).click()
    await expect(page.getByRole('button', { name: '已复制' })).toBeVisible()
    const link = await page.evaluate(() => navigator.clipboard.readText())
    expect(link).toMatch(/#\/components\/slider\?start=0&theme=dark$/)
    await page.goto(link)
    await page.reload()
    await expect(preview).toHaveAttribute('data-luma-theme', 'dark')
    await expect(preview.locator('output')).toHaveText('0%')
  }
  await page.getByRole('button', { name: '代码', exact: true }).click()
  await expect(page.locator('pre')).toContainText('"start": 0')
  await expect(page.locator('pre .syntax-keyword').first()).toBeVisible()
  if (browserName === 'chromium') {
    await page.getByRole('button', { name: '复制代码' }).click()
    await expect(page.getByRole('button', { name: '已复制' })).toBeVisible()
    const copied = await page.evaluate(() => navigator.clipboard.readText())
    expect(copied).toBe(await page.locator('pre').textContent())
  }
  await page.getByRole('button', { name: '重置' }).click()
  await page.getByRole('button', { name: '预览', exact: true }).click()
  await expect(preview.locator('output')).toHaveText('60%')
})

test('modal closes via Escape, backdrop or confirm and restores focus', async ({ page }) => {
  await go(page, 'components/dialog')
  const opener = page.getByRole('button', { name: '打开对话框' })
  await opener.focus()
  await opener.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveAccessibleName('保存本次更改？')
  await page.keyboard.press('Escape')
  await expect(opener).toBeFocused()
  await opener.click()
  await page.mouse.click(10, 10)
  await expect(dialog).not.toBeVisible()
  await page.getByText('点击遮罩关闭', { exact: true }).click()
  await opener.click()
  await page.mouse.click(10, 10)
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  await expect(page.getByRole('button', { name: /已保存/ })).toBeVisible()
})

test('Skill install and update commands work at narrow widths', async ({
  page,
  browserName,
  context,
}) => {
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.setViewportSize({ width: 360, height: 800 })
  await go(page, 'skill')
  const install = 'npx -y skills@1.12.2 add https://yhgcs.github.io/luma-ui/ -g -a codex -y'
  const update = 'npx -y skills@1.12.2 update luma-ui -g'
  const section = page.locator('.install-skill')
  await expect(section.locator('pre')).toHaveText(install)
  await page.getByRole('button', { name: '复制安装命令' }).click()
  await expect(page.locator('.skill-copy .copy')).toHaveAccessibleName('已复制')
  if (browserName === 'chromium')
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(install)
  await section.getByRole('radio', { name: '更新版本' }).click()
  await expect(section.locator('pre')).toHaveText(update)
  await section.getByRole('button', { name: '复制命令' }).click()
  await expect(section.locator('.copy')).toHaveAccessibleName('已复制')
  if (browserName === 'chromium')
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(update)
  const direct = 'npx -y https://vipdev.top/luma-ui/downloads/luma-ui-skill-' + version + '.tgz'
  await section.getByRole('radio', { name: '镜像直装' }).click()
  await expect(section.locator('pre')).toHaveText(direct + ' --update')
  await section.getByRole('radio', { name: '首次安装' }).click()
  await expect(section.locator('pre')).toHaveText(direct)
  await page.getByRole('button', { name: '复制安装命令' }).click()
  await expect(page.locator('.skill-copy .copy')).toHaveAccessibleName('已复制')
  if (browserName === 'chromium')
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(direct)
  await section.getByText('安装路径和离线安装').click()
  await expect(section.getByRole('link', { name: 'Skill ZIP' })).toHaveAttribute(
    'download',
    'luma-ui-skill.zip',
  )
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
})

test('documentation, theme editor, AI example and working downloads', async ({ page }) => {
  await go(page)
  await page.getByText('快速开始', { exact: true }).click()
  for (const [tool, command] of Object.entries({
    npm: 'npm install',
    pnpm: 'pnpm add',
    yarn: 'yarn add',
    bun: 'bun add',
  })) {
    await page.getByRole('radio', { name: tool, exact: true }).click()
    await expect(page.locator('pre').first()).toHaveText(command + ' luma-kit-react')
  }
  await expect(page.getByRole('link', { name: 'luma-kit-react', exact: true })).toHaveAttribute(
    'href',
    'https://www.npmjs.com/package/luma-kit-react',
  )
  await page.getByRole('button', { name: '松绿' }).click()
  await page.getByRole('slider', { name: '圆角' }).press('End')
  await expect(page.locator('.builder-demo .lu-button')).toHaveCSS('background-color', 'rgb(0, 118, 93)')
  await expect(page.locator('.builder-demo .lu-button')).toHaveCSS('border-radius', '24px')
  await expect(page.locator('.part#theming pre')).toContainText('--lu-radius: 24px')
  await page.getByRole('link', { name: 'AI Skill', exact: true }).click()
  await page.getByRole('button', { name: '调整目标' }).click()
  const target = page.getByRole('slider', { name: '目标分钟数' })
  await target.press('ArrowRight')
  await page.getByRole('button', { name: '保存目标' }).click()
  await expect(page.locator('.skill-reading')).toContainText('目标 50 分钟')
  await page.getByRole('radio', { name: '提醒开关' }).click()
  await page.getByText('允许提醒', { exact: true }).click()
  await expect(page.getByLabel('提醒音量')).toBeDisabled()
  await page.getByRole('radio', { name: '主题定制' }).click()
  await expect(page.locator('.prompt-section:not(.skill-projects) .prompt-example')).toContainText(
    '松绿色',
  )
  await page.getByRole('radio', { name: '动效联动' }).click()
  await expect(page.locator('.prompt-section:not(.skill-projects) .prompt-example')).toContainText(
    'ActivityRings',
  )
  const templates = page.locator('.skill-projects')
  for (const [brand, id] of [
    ['Atelier', 'atelier'],
    ['Cirrus', 'cirrus'],
    ['Posta', 'posta'],
    ['Pico', 'pico'],
    ['Kino', 'kino'],
    ['Gridline', 'grid'],
    ['Crumb', 'crumb'],
    ['Astra', 'astra'],
    ['Fizz', 'fizz'],
    ['Folio', 'folio'],
    ['Relay', 'relay'],
    ['Ridge', 'ridge'],
    ['Halo', 'halo'],
    ['Alto', 'alto'],
    ['Forma', 'forma'],
    ['Orbit', 'orbit'],
    ['Aural', 'shop'],
    ['Lenso', 'studio'],
    ['Still', 'focus'],
    ['Pulse', 'pulse'],
  ]) {
    await templates.getByRole('radio', { name: brand }).click()
    await expect(templates.locator('pre')).toContainText(
      'create-example.mjs" ' + id + ' ./' + id + '-demo',
    )
    await expect(templates.locator('.prompt-example p')).toContainText('$luma-ui 从 ' + brand)
    await expect(templates.getByRole('link')).toHaveAttribute('href', '#/examples/' + id)
  }
  await templates.getByRole('button', { name: '复制提示词' }).click()
  await expect(templates.getByRole('button', { name: '已复制' })).toBeVisible()
  await page.getByRole('button', { name: '获取源码' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('link', { name: /在 GitHub 查看/ })).toHaveAttribute(
    'href',
    'https://github.com/yhgcs/luma-ui',
  )
  await expect(dialog.getByRole('link', { name: /在 npm 查看/ })).toHaveAttribute(
    'href',
    'https://www.npmjs.com/package/luma-kit-react',
  )
  const tgz = 'luma-kit-react-' + version + '.tgz'
  for (const [name, file] of [
    ['React 组件包', tgz],
    ['Luma UI Skill', 'luma-ui-skill.zip'],
    ['完整源码', 'luma-ui-' + version + '.zip'],
  ]) {
    const result = page.waitForEvent('download')
    await dialog.getByRole('link', { name: new RegExp(name) }).click()
    const download = await result
    expect(download.suggestedFilename()).toBe(file)
    const data = readFileSync(await download.path())
    expect(data.equals(readFileSync('apps/site/public/downloads/' + file))).toBe(true)
    if (file.endsWith('.tgz')) expect(data[0]).toBe(31)
    else {
      const contents = Object.keys(unzipSync(data))
      expect(contents.some((item) => item.endsWith('/SKILL.md'))).toBe(true)
      expect(contents.some((item) => item.includes('node_modules'))).toBe(false)
    }
  }
})

test('component directory links and code are live for every component', async ({ page }) => {
  await go(page, 'components')
  for (const { url, name } of catalog) {
    const link = page.locator('main a[href="' + url + '"]').first()
    await link.click()
    await expect(page.locator('h1')).toContainText(name)
    await expect(page.locator('.sample-area')).toBeVisible()
    await page.getByRole('button', { name: '代码', exact: true }).click()
    await expect(page.locator('pre')).toContainText("from 'luma-kit-react'")
    await expect(page.locator('pre')).not.toContainText("from '../controls'")
    await page.getByRole('button', { name: '预览', exact: true }).click()
  }
})

test('phone navigation, touch gallery and reduced motion', async ({ browser, baseURL, browserName }) => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 390, height: 844 },
    isMobile: browserName !== 'firefox',
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  await go(page)
  await expect(page.getByRole('switch', { name: '动态效果' })).not.toBeChecked()
  await page.getByLabel('展示日历', { exact: true }).tap()
  await expect(page.locator('.date')).toBeInViewport({ ratio: 0.94 })
  await page.setViewportSize({ width: 390, height: 754 })
  await expect(page.getByLabel('展示日历', { exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.date')).toBeInViewport({ ratio: 0.94 })
  await page.getByLabel('展示控制面板', { exact: true }).tap()
  await expect(page.locator('.controls')).toBeInViewport({ ratio: 0.94 })
  await page.getByLabel('展开导航', { exact: true }).tap()
  await page.getByRole('link', { name: '组件', exact: true }).tap()
  await page.getByRole('link', { name: /Button 按钮/ }).tap()
  await page.getByLabel('切换组件').selectOption('#/components/switch')
  await expect(page.locator('h1')).toContainText('Switch')
  await page.locator('.sample-area .lu-switch').tap()
  await expect(page.locator('.sample-area input')).not.toBeChecked()
  await page.close()
})
