import { expect, test, type Page } from '@playwright/test'
import { catalog } from '../../apps/site/src/catalog'
import { cases } from '../../apps/site/src/showcase/cases'
import { english } from '../../apps/site/src/locales/messages'

async function verifyEnglish(page: Page) {
  const remaining = await page.evaluate(() => {
    const text = document.body.innerText.split('\n').filter((s) => s.trim() !== '中文')
    const attrs = [...document.querySelectorAll('[aria-label],[placeholder],[title],[alt]')].flatMap(
      (el) => {
        if (!el.getClientRects().length || el.closest('.language-button')) return []
        return ['aria-label', 'placeholder', 'title', 'alt'].map((name) => el.getAttribute(name) ?? '')
      },
    )
    // User-facing English copy should not inherit full-width punctuation from the source locale.
    return [
      ...new Set([
        ...text.filter((s) => /[\p{Script=Han}。！：，]/u.test(s)),
        ...attrs.filter((s) => /\p{Script=Han}/u.test(s)),
      ]),
    ]
  })
  expect(remaining, page.url()).toEqual([])
}
test.beforeEach(async ({ page }) => {
  page.on('pageerror', (e) => {
    throw e
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
})

test('switches language in place and keeps the current theme, edits, form data and route', async ({
  page,
}) => {
  await page.goto('/#/components/input?theme=dark')
  await page.locator('.sample-area input').fill('My draft')
  await page.getByLabel('标签', { exact: true }).fill('Display · 名字')
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await expect(page).toHaveURL(/\?lang=en#\/components\/input\?theme=dark$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US')
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /preview\.en\.webp$/)
  await expect(page.locator('.sample-area')).toHaveAttribute('data-luma-theme', 'dark')
  await expect(page.locator('.sample-area input')).toHaveValue('My draft')
  await expect(page.locator('.sample-area input')).toHaveAccessibleName('Display · 名字')
  await page.getByRole('button', { name: 'Code', exact: true }).click()
  await expect(page.locator('pre')).toContainText('Display · 名字')
  await expect(page.locator('pre')).toContainText('Enter your name')
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect(page.locator('pre')).toContainText('Display name')
  await page.goto('/#/docs')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US')
  await expect(page.locator('.starter-preview')).toContainText('Receive notifications')
  const calendar = page.locator('.locale-demo')
  const chosen = calendar.getByRole('gridcell', { selected: true })
  const initial = await chosen.innerText()
  await calendar.getByRole('radio', { name: 'Chinese' }).click()
  await expect(chosen).toHaveText(initial)
  await expect(calendar.getByRole('button', { name: '下个月' })).toBeVisible()
  await expect(page.locator('.part#language pre')).toContainText('zh-CN')
  await calendar.getByRole('radio', { name: 'English' }).click()
  await expect(chosen).toHaveText(initial)
  await expect(page.locator('.part#language pre')).toContainText('en-US')
  await page.getByRole('button', { name: '切换到中文' }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/preview\.webp$/)
  await expect(page.locator('h1')).toHaveText('快速开始')
  await page.goto('/?lang=en#/skill')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US')
  await page.locator('details summary').click()
  await verifyEnglish(page)
  await page.getByText('Notifications', { exact: true }).click()
  await expect(page.getByRole('switch', { name: 'Allow alerts' })).toBeChecked()
  await expect(page.locator('.prompt-example').first()).toContainText('Use $luma-ui')
})

test('English docs cover every component, both search languages and interactive control labels', async ({
  page,
}) => {
  test.setTimeout(90000)
  await page.goto('/?lang=en#/')
  await expect(page.getByRole('heading', { name: /Make interaction/ })).toBeVisible()
  await verifyEnglish(page)
  await page.getByRole('link', { name: 'Browse components' }).click()
  await expect(page.locator('.component')).toHaveCount(100)
  await verifyEnglish(page)
  await page.getByRole('button', { name: 'Motion', exact: true }).click()
  await page.getByLabel('Filter components').fill('翻转')
  await expect(page.locator('.component h2')).toHaveText('FlipCard')
  await expect(page.getByRole('button', { name: '切换到中文' })).toBeVisible()
  await page.locator('.language-button').click()
  await expect(page.getByLabel('筛选组件')).toHaveValue('翻转')
  await expect(page.getByRole('button', { name: '动效', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.getByLabel('筛选组件').fill('flip card')
  await expect(page.locator('.component h2')).toContainText('翻转卡片')
  await page.locator('.language-button').click()
  for (const item of catalog) {
    await page.goto('/?lang=en' + item.url)
    await expect(page.locator('h1')).toHaveText(item.name)
    await expect(page.locator('.detail-description')).toHaveText(english(item.description))
    await expect(page.locator('.api h2')).toHaveText('Props')
    await verifyEnglish(page)
    await page.getByRole('button', { name: 'Code', exact: true }).click()
    await expect(page.locator('.playground pre')).toContainText('export default function')
    await expect(page.locator('.playground pre')).not.toContainText(/useT\(|\p{Script=Han}/u)
  }
})

test('all 20 apps retain in-progress choices and expose bilingual project downloads', async ({
  page,
}) => {
  test.setTimeout(120000)
  for (const app of cases) {
    await page.goto('/?lang=en#/examples/' + app.id)
    await expect(page.locator('.cs-view [class$="-app"]')).toBeVisible()
    await expect(page).toHaveTitle(english(app.name) + ' · Luma UI')
    await verifyEnglish(page)
    if (app.id === 'atelier') {
      await page.getByRole('radio', { name: 'Rose gold' }).click()
      await page.locator('.language-button').click()
      await expect(page.locator('.at-part').first()).toContainText('玫瑰金')
      await page.locator('.language-button').click()
    } else if (app.id === 'cirrus') {
      await page.getByRole('button', { name: 'Birch Pass' }).click()
      await page.locator('.language-button').click()
      await expect(page.locator('.ci-copy h2')).toHaveText('白桦岭')
      await page.locator('.language-button').click()
    } else if (app.id === 'posta') {
      await page.locator('.po-writing textarea').fill('Across the bay')
      await page.locator('.language-button').click()
      await expect(page.locator('.po-writing textarea')).toHaveValue('Across the bay')
      await page.locator('.language-button').click()
    } else if (app.id === 'pico') {
      await page.locator('.pi-strip button').nth(1).click()
      await page.locator('.language-button').click()
      await expect(page.locator('.pi-strip button').nth(1)).toHaveAttribute('aria-pressed', 'true')
      await page.locator('.language-button').click()
    } else if (app.id === 'kino') {
      await page.locator('.ki-dates button').nth(1).click()
      await page.locator('.language-button').click()
      await expect(page.locator('.ki-info h2')).toHaveText('在风里计数')
      await page.locator('.language-button').click()
    } else if (app.id === 'grid') {
      await page.locator('.gr-settings input').first().press('Home')
      await page.locator('.language-button').click()
      await expect(page.locator('.gr-settings input').first()).toHaveValue('0')
      await page.locator('.language-button').click()
    } else if (app.id === 'crumb') {
      await page.getByRole('button', { name: 'More servings' }).click()
      await page.locator('.language-button').click()
      await expect(page.locator('.cr-items b').first()).toContainText('350 g')
      await page.locator('.language-button').click()
    } else if (app.id === 'astra') {
      await page.locator('.as-switch button').nth(1).click()
      await page.locator('.lu-compass').press('Home')
      await page.locator('.language-button').click()
      await expect(page.locator('.as-story h2')).toHaveText('Lyra')
      await expect(page.locator('.lu-compass')).toHaveAttribute('aria-valuenow', '0')
      await page.locator('.language-button').click()
    } else if (app.id === 'fizz') {
      await page.locator('.fz-flavors button').nth(3).click()
      await page.locator('.language-button').click()
      await expect(page.locator('.fz-title h2')).toContainText('蓝莓')
      await page.locator('.language-button').click()
      await expect(page.locator('.fz-title h2')).toContainText('Blueberry')
    } else if (app.id === 'folio') {
      await page.locator('.lu-strip button').nth(2).click()
      await page.locator('.language-button').click()
      await expect(page.locator('.fl-description h2')).toHaveText('青蘅蝶')
      await page.locator('.language-button').click()
      await expect(page.locator('.fl-description h2')).toHaveText('Juniper')
    } else if (app.id === 'relay') {
      await page.locator('.ry-inspector textarea').fill('  Tide  ')
      await page.locator('.language-button').click()
      await expect(page.getByLabel('输入文本', { exact: true })).toHaveValue('  Tide  ')
      await page.locator('.language-button').click()
    } else if (app.id === 'ridge') {
      await page.locator('.rg-trips button').nth(2).click()
      await page.locator('.language-button').click()
      await expect(page.locator('.rg-title h2')).toHaveText('雪松山脊')
      await page.locator('.language-button').click()
      await expect(page.locator('.rg-title h2')).toHaveText('Cedar Ridge')
    } else if (app.id === 'shop') {
      await page.getByText('Travel Kit', { exact: true }).click()
      await page.locator('.language-button').click()
      await expect(page.getByRole('button', { name: /旅行套装/ })).toHaveAttribute('aria-pressed', 'true')
      await page.locator('.language-button').click()
      await page.getByRole('button', { name: 'Add to bag' }).click()
      await expect(page.getByRole('button', { name: /Increase Pearl Travel Kit quantity/ })).toBeVisible()
      await verifyEnglish(page)
      await page.keyboard.press('Escape')
      await expect(page.getByRole('dialog')).toHaveCount(0)
    } else if (app.id === 'studio') {
      await page.getByRole('button', { name: 'Mono' }).click()
      await page.locator('.language-button').click()
      await expect(page.getByRole('button', { name: '黑白' })).toHaveAttribute('aria-pressed', 'true')
      await page.locator('.language-button').click()
    } else if (app.id === 'pulse') {
      await page.getByRole('button', { name: 'Log workout' }).click()
      await page.getByLabel('Activity', { exact: true }).selectOption({ label: 'Cycling' })
      await page.getByLabel('Notes').fill('Riverside')
      await page.getByRole('button', { name: 'Save workout' }).click()
      await expect(page.getByText('Riverside')).toBeVisible()
      await page.locator('.language-button').click()
      await expect(page.getByText('骑行', { exact: true })).toBeVisible()
      await expect(page.getByText('Riverside')).toBeVisible()
      await page.locator('.language-button').click()
    } else if (app.id === 'halo') {
      await page.getByRole('button', { name: 'Next scene' }).click()
      await page.locator('.language-button').click()
      await expect(page.locator('.ha-caption h2')).toHaveText('落日玫瑰')
      await page.locator('.language-button').click()
      await expect(page.locator('.ha-caption h2')).toHaveText('Sunset rose')
    } else if (app.id === 'alto') {
      const choice = page.locator('.lu-seat-row button:enabled').first()
      const label = (await choice.innerText()).trim()
      await choice.click()
      await page.locator('.language-button').click()
      await expect(page.locator('.al-seats')).toContainText(label)
      await page.locator('.language-button').click()
    } else if (app.id === 'forma') {
      await page.getByLabel('Headline').fill('Custom')
      await page.locator('.language-button').click()
      await expect(page.getByLabel('海报文字')).toHaveValue('Custom')
      await page.locator('.language-button').click()
    } else if (app.id === 'orbit') {
      await page.getByRole('checkbox', { name: 'Morning run' }).uncheck()
      await page.locator('.language-button').click()
      await expect(page.getByRole('checkbox', { name: '晨间慢跑' })).not.toBeChecked()
      await page.locator('.language-button').click()
    } else {
      await page.getByRole('button', { name: 'Next track' }).click()
      await page.locator('.language-button').click()
      await expect(page.getByText('Blue Tide')).toBeVisible()
      await expect(page.getByText(/潮汐/)).toBeVisible()
      await page.locator('.language-button').click()
    }
    await verifyEnglish(page)
    await page.getByRole('button', { name: 'View source' }).click()
    await expect(page.getByRole('link', { name: 'Download project' })).toHaveAttribute(
      'download',
      new RegExp('luma-' + app.id + '-'),
    )
    await expect(page.getByRole('dialog').locator('pre')).toContainText('export default function')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  }
})

test('English content fits mobile, tablet and desktop including case navigation', async ({ page }) => {
  test.setTimeout(60000)
  const routes = [
    '',
    'components',
    'components/activityrings',
    'docs',
    'skill',
    'examples',
    ...cases.map((c) => 'examples/' + c.id),
  ]
  for (const width of [320, 390, 768, 860, 1080]) {
    await page.setViewportSize({ width, height: 810 })
    for (const path of routes) {
      await page.goto('/?lang=en#/' + path)
      if (path.startsWith('examples/'))
        await expect(page.locator('.cs-view [class$="-app"]')).toBeVisible()
      else await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.locator('.language-button')).toBeInViewport()
      const scroll = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      expect.soft(scroll, path + ' at ' + width).toBeLessThanOrEqual(1)
    }
  }
})
