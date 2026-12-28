import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { version } from '../../packages/ui/package.json'

test('standalone file runs without a server and preserves all downloads', async ({
  page,
  context,
  browserName,
}) => {
  test.setTimeout(105000)
  const remote: string[] = []
  const errors: string[] = []
  page.on('request', (req) => {
    if (/^https?:/.test(req.url())) remote.push(req.url())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  // Playwright WebKit's network emulation blocks the file: navigation itself.
  if (browserName === 'webkit')
    await context.route(/^https?:/, (route) => route.abort('internetdisconnected'))
  else await context.setOffline(true)
  await page.goto(pathToFileURL('dist/Luma-UI.html').href)
  await expect(page.locator('h1')).toContainText('让交互')
  const scene = page.locator('.scenery img.active')
  await expect.poll(() => scene.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(900)
  await page.getByRole('button', { name: '播放', exact: true }).click()
  await expect
    .poll(() => page.locator('audio').evaluate((el: HTMLAudioElement) => el.currentTime))
    .toBeGreaterThan(0.05)
  await page.getByRole('button', { name: '下一首' }).click()
  await expect(page.getByText('Blue Tide')).toBeVisible()
  await expect
    .poll(() => page.locator('audio').evaluate((el: HTMLAudioElement) => el.currentTime))
    .toBeGreaterThan(0.05)
  await page.getByRole('link', { name: '浏览组件', exact: true }).click()
  await page.getByRole('link', { name: /Card 卡片/ }).click()
  const preview = page.locator('.sample-Card')
  await expect(preview).toHaveCSS('background-image', /blob:/)
  await page.getByLabel('切换预览外观').click()
  await page.getByLabel('标题', { exact: true }).fill('旅途')
  await expect(preview).toContainText('旅途')
  await page.getByRole('button', { name: '代码', exact: true }).click()
  await expect(page.locator('.playground pre')).toContainText('旅途')
  await expect(page.locator('pre .syntax-keyword').first()).toBeVisible()
  const notices = page.waitForEvent('download')
  await page.getByRole('link', { name: 'MIT License' }).click()
  const license = readFileSync(await (await notices).path(), 'utf8')
  expect(license).toContain('Luma UI contributors')
  expect(license).toContain('lucide-react')
  await page.getByRole('button', { name: '获取源码' }).click()
  for (const file of [
    'luma-kit-react-' + version + '.tgz',
    'luma-ui-skill.zip',
    'luma-ui-' + version + '.zip',
  ]) {
    const started = page.waitForEvent('download')
    await page.locator('dialog [download="' + file + '"]').click()
    const download = await started
    expect(download.suggestedFilename()).toBe(file)
    expect(
      readFileSync(await download.path()).equals(readFileSync('apps/site/public/downloads/' + file)),
    ).toBe(true)
  }
  await page.keyboard.press('Escape')
  for (const [id, title] of [
    ['atelier', 'Atelier'],
    ['cirrus', 'Cirrus'],
    ['posta', 'Posta'],
    ['pico', 'Pico'],
    ['kino', 'Kino'],
    ['grid', 'Gridline'],
    ['crumb', 'Crumb'],
    ['astra', 'Astra'],
    ['fizz', 'Fizz'],
    ['folio', 'Folio'],
    ['relay', 'Relay'],
    ['ridge', 'Ridge'],
    ['halo', 'Halo'],
    ['alto', 'Alto'],
    ['forma', 'Forma'],
    ['orbit', 'Orbit'],
    ['shop', 'Aural'],
    ['studio', 'Lenso'],
    ['pulse', '活动概览'],
    ['focus', 'Still'],
  ]) {
    await page.evaluate((key) => {
      location.hash = '#/examples/' + key
    }, id)
    await expect(page.locator('h1')).toContainText(title)
    if (id === 'shop')
      await expect
        .poll(() =>
          page
            .locator('.au-zoom img')
            .first()
            .evaluate((e: HTMLImageElement) => e.naturalWidth),
        )
        .toBeGreaterThan(900)
    if (id === 'studio') await expect(page.locator('.le-frame canvas').first()).toBeVisible()
    if (id === 'focus') await expect(page.locator('audio')).toHaveAttribute('src', /blob:/)
    await page.getByRole('button', { name: '查看源码' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.locator('pre code')).toContainText('export default function')
    const file = 'luma-' + id + '-' + version + '.zip'
    const pending = page.waitForEvent('download')
    await dialog.getByRole('link', { name: '下载独立项目' }).click()
    const download = await pending
    expect(download.suggestedFilename()).toBe(file)
    expect(
      readFileSync(await download.path()).equals(readFileSync('apps/site/public/downloads/' + file)),
    ).toBe(true)
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
  }
  await page.locator('.language-button').click()
  await expect(page.getByText('Focus timer', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Back to examples' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Examples')
  expect(errors).toEqual([])
  expect(remote).toEqual([])
})
