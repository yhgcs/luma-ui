import { test, expect, type Page, type Locator } from '@playwright/test'
import { readFileSync } from 'node:fs'

const button = (p: Page | Locator, name: string) => p.getByRole('button', { name, exact: true })
const app = (page: Page, id: string) => page.goto('/?lang=en#/examples/' + id)
test.beforeEach(async ({ page }) => {
  page.on('pageerror', (e) => {
    throw e
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
})

test('Astra restores a world and its longitude, edits notes and starts a rotation from the radial menu', async ({
  page,
}) => {
  await app(page, 'astra')
  const dial = page.locator('.lu-compass')
  await button(page, 'Next planet').click()
  await dial.press('End')
  await dial.press('PageDown')
  await expect(page.locator('.lu-planet')).toHaveAttribute('aria-valuenow', '344')
  const dialog = page.getByRole('dialog')
  await button(page, 'Observation tools').click()
  await dialog.getByRole('button', { name: 'Add note', exact: true }).click()
  await expect(dialog.getByText(/Lyra · 344°/)).toBeVisible()
  await page.getByRole('textbox').fill('Polar light')
  await button(dialog, 'Save note').click()
  await page.reload()
  await page.locator('.as-notes').click()
  await dialog.getByText('Polar light', { exact: true }).click()
  await expect(page.locator('.as-story h2')).toHaveText('Lyra')
  await expect(dial).toHaveAttribute('aria-valuenow', '344')
  await page.locator('.as-notes').click()
  await button(dialog, 'Edit Polar light').click()
  await page.getByRole('textbox').fill('A second look')
  await button(dialog, 'Save note').click()
  await button(dialog, 'Delete A second look').click()
  await button(dialog, 'Delete').click()
  await expect(dialog.locator('article')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await button(page, 'Observation tools').click()
  await button(dialog, 'Start rotation').click()
  await expect(dial).not.toHaveAttribute('aria-valuenow', '344')
  await dial.press('Home')
  await expect(dial).toHaveAttribute('aria-valuenow', '0')
  await expect(button(page, 'Start rotation')).toBeVisible()
})
test('Fizz persists a named drink, exports exact amounts, updates it and deletes it', async ({
  page,
}) => {
  await app(page, 'fizz')
  const dialog = page.getByRole('dialog')
  await button(page, 'Orange').click()
  await page.getByRole('slider', { name: 'Serving size' }).press('End')
  await page.getByRole('slider', { name: 'Juice ratio' }).press('End')
  await button(page, 'Cherry').click()
  await page.locator('.lu-peel').click()
  await expect(page.locator('.lu-peel')).toHaveAccessibleName(/336 ml.*144 ml/)
  await page.locator('.fz-save').click()
  await page.getByRole('textbox').fill('Sunburst')
  await button(dialog, 'Save').click()
  await page.reload()
  await page.locator('.fz-app > header button').click()
  await dialog.getByText('Sunburst', { exact: false }).first().click()
  await expect(page.locator('.fz-title h2')).toContainText('Orange')
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('link', { name: 'Download recipe' }).click(),
  ])
  const text = readFileSync(await download.path(), 'utf8')
  for (const part of ['Sunburst', 'Orange', '480 ml', '336 ml', '144 ml', 'Cherry'])
    expect(text).toContain(part)
  await page.locator('.fz-save').click()
  await page.getByRole('textbox').fill('Dawn')
  await button(dialog, 'Save').click()
  await page.locator('.fz-app > header button').click()
  await button(dialog, 'Delete Dawn').click()
  await button(dialog, 'Delete').click()
  await expect(dialog).toContainText('Save your first mix')
})
test('Folio keeps bookmarks and notes independent across its reading modes', async ({ page }) => {
  await app(page, 'folio')
  await button(page, 'Next plate').click()
  await button(page, 'Bookmark plate').click()
  await button(page, 'Magnify').click()
  await expect(page.locator('.lu-loupe')).toHaveAttribute('aria-pressed', 'true')
  await button(page, 'Details').click()
  await page.locator('.lu-pin').last().click()
  await expect(page.locator('.lu-callout')).toContainText('Hindwing')
  await button(page, 'Write a note').click()
  await page.getByRole('textbox').fill('Gold edging')
  await button(page, 'Save note').click()
  await page.reload()
  await page.locator('.fl-app > header button').click()
  await expect(page.locator('.fl-memo')).toHaveText('Gold edging')
  await expect(page.locator('.lu-strip button')).toHaveCount(1)
  await button(page, 'Remove bookmark').click()
  await expect(page.locator('.fl-empty')).toBeVisible()
  await page.locator('.fl-empty button').click()
  await expect(button(page, 'Bookmark plate')).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('.fl-memo')).toHaveText('Gold edging')
  await button(page, 'Edit note').click()
  await button(page, 'Delete note').click()
  await expect(page.locator('.fl-memo')).toHaveCount(0)
})
test('Relay edits real steps, pauses and resumes, and exports the final result without storing input', async ({
  page,
}) => {
  await app(page, 'relay')
  const run = page.locator('.ry-toolbar .lu-button')
  const input = page.locator('.ry-inspector textarea')
  await input.fill(' comet \n  atlas\ncomet\n \nSun\nAtlas')
  await button(page, 'Add step').click()
  await page.getByRole('dialog').getByRole('combobox').selectOption('upper')
  await button(page, 'Insert step').click()
  await button(page, 'Move up').click()
  await button(page, 'Move up').click()
  await expect(page.locator('.lu-node small')).toHaveText([
    '6 lines',
    '5 lines',
    '5 lines',
    '3 lines',
    '3 lines',
    '3 lines',
  ])
  await run.click()
  await expect(run).toHaveText('Pause')
  await run.click()
  await expect(run).toHaveText('Resume')
  await expect(input).toBeDisabled()
  await expect(page.getByRole('log')).toContainText('Paused')
  await run.click()
  await expect(page.locator('.ry-tools [role=status]')).toHaveText('Complete', { timeout: 8000 })
  await expect(page.locator('.ry-table code')).toHaveText(['ATLAS', 'COMET', 'SUN'])
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    button(page, 'Export TXT').click(),
  ])
  expect(readFileSync(await download.path(), 'utf8')).toBe('ATLAS\nCOMET\nSUN')
  await page.reload()
  await expect(input).not.toHaveValue(/comet/)
  await expect(page.locator('.lu-node').nth(2)).toContainText('Uppercase')
  await page.locator('.lu-node').nth(2).click()
  await button(page, 'Remove step').click()
  await expect(page.locator('.lu-node')).toHaveCount(5)
  await run.click()
  await button(page, 'Stop').click()
  await expect(input).toBeEnabled()
  await expect(page.getByRole('log')).toContainText('Stopped')
})
test('Ridge keeps elevation, map and clock synchronized through replays, saves and next-day arrivals', async ({
  page,
}) => {
  await app(page, 'ridge')
  await button(page, 'Lake district').click()
  const trace = page.locator('.lu-trace'),
    chart = page.locator('.lu-profile')
  await trace.press('End')
  await expect(chart).toHaveAttribute('aria-valuenow', '100')
  await chart.press('Home')
  await expect(trace).toHaveAttribute('aria-valuenow', '0')
  await button(page, 'Zoom in').click()
  await expect(page.locator('.lu-viewport')).toHaveAttribute('aria-label', /135%/)
  await page.locator('.rg-when').click()
  const dial = page.locator('.lu-dial-time')
  await dial.press('End')
  await dial.press('Enter')
  await dial.press('End')
  await button(page, 'Apply time').click()
  await expect(page.locator('.rg-when')).toContainText('02:15 +1')
  await page.getByRole('slider', { name: 'Pace' }).press('End')
  await expect(page.locator('.rg-when')).toContainText('01:28 +1')
  await button(page, 'Save plan').click()
  await page.reload()
  await page.locator('.rg-app > header button').click()
  await page.locator('.rg-saved strong').click()
  await expect(page.locator('.rg-title h2')).toHaveText('Mirror Lake')
  await expect(page.locator('.rg-when')).toContainText('01:28 +1')
  await button(page, 'Replay trail').click()
  await expect.poll(async () => Number(await trace.getAttribute('aria-valuenow'))).toBeGreaterThan(1)
  await button(page, 'Pause').click()
  await expect(chart).toHaveAttribute('aria-valuenow', (await trace.getAttribute('aria-valuenow'))!)
  await button(page, 'Saved plan').click()
  await expect(page.locator('.rg-app > header b')).toHaveText('0')
})

test.describe('Touch gestures', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
  test('touch zoom and reset work with the controls and a pinch followed by a pan where supported', async ({
    page,
    browserName,
  }) => {
    await app(page, 'ridge')
    const vp = page.locator('.lu-viewport')
    await vp.scrollIntoViewIfNeeded()
    const zoom = page.locator('.lu-zoom-controls button')
    await zoom.last().tap()
    await expect(vp).toHaveAttribute('aria-label', /135%/)
    await zoom.first().tap()
    await expect(vp).toHaveAttribute('aria-label', /100%/)
    await zoom.last().tap()
    await zoom.nth(1).tap()
    await expect(vp).toHaveAttribute('aria-label', /100%/)
    // Chromium's protocol also supports physical multi-touch sequences.
    if (browserName !== 'chromium') return
    const box = (await vp.boundingBox())!
    const client = await page.context().newCDPSession(page)
    const point = (x: number, y: number, id: number) => ({
      x: box.x + x * box.width,
      y: box.y + y * box.height,
      id,
    })
    const a = point(0.43, 0.64, 1),
      b = point(0.58, 0.64, 2)
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a, b] })
    for (let step = 1; step <= 6; step++)
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [point(0.43 - step * 0.021, 0.64, 1), point(0.58 + step * 0.021, 0.64, 2)],
      })
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect
      .poll(async () => parseInt(await page.locator('.lu-zoom-controls button').nth(1).innerText()))
      .toBeGreaterThan(180)
    const transform = () => vp.locator('.lu-zoom-content').evaluate((el) => el.style.transform)
    const initial = await transform()
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a] })
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [point(0.67, 0.66, 1)],
    })
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect.poll(transform).not.toBe(initial)
    await page.locator('.lu-zoom-controls button').nth(1).tap()
    await expect(vp).toHaveAttribute('aria-label', /100%/)
  })
  test('phone controls remain usable with unavailable browser storage', async ({ page }) => {
    await page.addInitScript(() =>
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('No storage')
        },
      }),
    )
    await app(page, 'folio')
    await page.locator('.fl-bookmark').tap()
    await expect(page.locator('.fl-bookmark')).toHaveAttribute('aria-pressed', 'true')
    await page.locator('.fl-mode button').nth(1).tap()
    await page.locator('.lu-loupe').tap()
    await expect(page.locator('.lu-loupe')).toHaveCount(0)
    await button(page, 'Details').tap()
    const pin = page.locator('.lu-pin').last()
    await pin.tap()
    await expect(page.locator('.lu-callout')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('.lu-callout')).toHaveCount(0)
    await expect(pin).toBeFocused()
    await pin.tap()
    await expect(pin).toHaveAttribute('aria-expanded', 'true')
    await pin.tap()
    await expect(pin).toHaveAttribute('aria-expanded', 'false')
    await app(page, 'relay')
    await page.locator('.ry-jump').first().tap()
    await expect(page.locator('.ry-inspector textarea')).toBeInViewport()
    await page.locator('.ry-inspector textarea').fill('One\nTwo\nTwo')
    await page.locator('.ry-jump').last().tap()
    await expect(page.locator('.ry-board')).toBeInViewport()
    await page.locator('.ry-rail button').last().tap()
    await expect(page.locator('.ry-table code')).toHaveText(['One', 'Two'])
  })
})
