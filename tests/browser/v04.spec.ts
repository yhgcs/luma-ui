import { test, expect, type Page, type Locator } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
})
async function sample(page: Page, id: string) {
  await page.goto('/?lang=en#/components/' + id)
  const s = page.locator('.sample-area')
  await expect(s).toBeVisible()
  await s.scrollIntoViewIfNeeded()
  return s
}
async function drag(page: Page, locator: Locator, start: number[], end: number[], cancel = false) {
  await locator.scrollIntoViewIfNeeded()
  const b = (await locator.boundingBox())!
  const point = (pos: number[]) => [b.x + b.width * pos[0], b.y + b.height * pos[1]] as const
  await page.mouse.move(...point(start))
  if (cancel)
    await locator.evaluate((el) =>
      el.addEventListener(
        'pointerdown',
        (e) => el.setAttribute('data-pid', String((e as PointerEvent).pointerId)),
        { once: true },
      ),
    )
  await page.mouse.down()
  await page.mouse.move(...point(end), { steps: 10 })
  if (cancel)
    await locator.dispatchEvent('pointercancel', {
      pointerId: Number(await locator.getAttribute('data-pid')),
      pointerType: 'mouse',
    })
  await page.mouse.up()
}
test('fourth scene, lazy playground and linked guide work on a direct visit and on navigation', async ({
  page,
}) => {
  await page.goto('/?lang=en')
  const planetScene = page.getByRole('button', { name: 'Vesper in orbit' })
  await planetScene.click()
  await expect(planetScene).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.hero-orbit .lu-planet')).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-luma-theme', 'dark')
  await page.locator('.explore').scrollIntoViewIfNeeded()
  await page.locator('.categories button').filter({ hasText: 'Planet' }).click()
  await expect(page.locator('.playground .lu-planet')).toBeVisible()
  await page.goto('/?lang=en#/docs')
  const globe = page.locator('#planet .lu-planet')
  await globe.press('End')
  await expect(page.locator('#planet .lu-compass')).toHaveAttribute('aria-valuenow', '359')
  await page.locator('#planet .lu-compass').press('ArrowRight')
  await expect(globe).toHaveAttribute('aria-valuenow', '0')
})
test('the full gallery keeps pointer gestures on tree nodes, dividers and thumbnails, with usable document links', async ({
  page,
}) => {
  await page.goto('/?lang=en#/components')
  const node = page.getByRole('treeitem', { name: 'Themes' })
  await node.click()
  await page.getByRole('treeitem', { name: 'night.css' }).click()
  await expect(page.getByRole('treeitem', { name: 'night.css' })).toHaveAttribute('aria-selected', 'true')
  await drag(page, page.locator('.lu-split'), [0.433, 0.5], [0.71, 0.5])
  const split = page.getByRole('separator', { name: 'Pane ratio' })
  await expect.poll(async () => Number(await split.getAttribute('aria-valuenow'))).toBeGreaterThan(62)
  await split.dblclick()
  await expect(split).toHaveAttribute('aria-valuenow', '43')
  await page.locator('.lu-strip button').nth(1).click()
  await expect(page.locator('.lu-strip button').nth(1)).toHaveAttribute('aria-pressed', 'true')
  await expect(page).toHaveURL(/components$/)
  await page.locator('a[href="#/components/treeview"]').click()
  await expect(page.locator('h1')).toContainText('TreeView')
})
test('a planet repaints its texture and rolls back a cancelled pointer gesture', async ({ page }) => {
  const s = await sample(page, 'planet')
  const planet = s.locator('.lu-planet')
  await expect.poll(() => planet.evaluate((c: HTMLCanvasElement) => c.width)).toBeGreaterThan(100)
  const pixels = () => planet.evaluate((c: HTMLCanvasElement) => c.toDataURL().slice(-10240))
  const before = await pixels()
  await drag(page, planet, [0.76, 0.5], [0.26, 0.58])
  const degree = await planet.getAttribute('aria-valuenow')
  expect(Number(degree)).toBeGreaterThan(90)
  await expect.poll(pixels).not.toEqual(before)
  await drag(page, planet, [0.24, 0.4], [0.82, 0.52], true)
  await expect(planet).toHaveAttribute('aria-valuenow', degree!)
})
test('radial tools restore keyboard focus and Escape leaves the command unchanged', async ({ page }) => {
  const s = await sample(page, 'radialmenu')
  const trigger = s.locator('.lu-radial > button')
  await trigger.click()
  const enabled = s.locator('[data-command]:enabled')
  await expect(enabled.first()).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(enabled.last()).toBeFocused()
  const label = await enabled.last().getAttribute('aria-label')
  await page.keyboard.press('Enter')
  await expect(trigger).toBeFocused()
  await expect(s.locator('small')).toHaveText(label!)
  await trigger.click()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await expect(s.locator('small')).toHaveText(label!)
})
test('manual peel honors a cancellation, click and keyboard, and reduced motion skips confetti', async ({
  page,
}) => {
  const s = await sample(page, 'peelsticker'),
    sticker = s.locator('.lu-peel')
  await drag(page, sticker, [0.74, 0.73], [0.12, 0.15], true)
  await expect(sticker).toHaveAttribute('aria-pressed', 'false')
  await drag(page, sticker, [0.74, 0.73], [0.12, 0.15])
  await expect(sticker).toHaveAttribute('aria-pressed', 'true')
  await sticker.press('Enter')
  await expect(sticker).toHaveAttribute('aria-pressed', 'false')
  const action = (await sample(page, 'confettibutton')).locator('.lu-confetti')
  await action.click()
  await expect(action).toContainText('1')
  await expect(action.locator('i')).toHaveCount(0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await action.click()
  await expect(action.locator('i').first()).toBeAttached()
  await expect(action.locator('i')).toHaveCount(0)
})
test('reading controls support swipe, cancelled turns, lens movement and Escape', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const book = await sample(page, 'pageturn')
  await drag(page, book.locator('.lu-page-window'), [0.84, 0.6], [0.24, 0.5], true)
  await expect(book.locator('.lu-pages span')).toHaveText('1 / 3')
  await drag(page, book.locator('.lu-page-window'), [0.81, 0.5], [0.42, 0.5])
  await expect(book.locator('.lu-pages span')).toHaveText('2 / 3')
  await expect(book.locator('.lu-leaf')).toHaveCount(0)
  await book.locator('.lu-page-window').press('End')
  await expect(book.locator('.lu-pages span')).toHaveText('3 / 3')
  const loupe = (await sample(page, 'magnifier')).locator('.lu-loupe')
  await expect(loupe).toBeVisible()
  await expect.poll(async () => (await loupe.boundingBox())?.width).toBeGreaterThan(240)
  await drag(page, loupe, [0.2, 0.4], [0.8, 0.5])
  await expect(loupe).toHaveAttribute('aria-pressed', 'true')
  await expect
    .poll(() =>
      loupe
        .locator('span')
        .evaluate((el) => (el as HTMLElement).offsetLeft / el.parentElement!.clientWidth),
    )
    .toBeGreaterThan(0.7)
  await loupe.press('Escape')
  await expect(loupe).toHaveAttribute('aria-pressed', 'false')
  const mark = (await sample(page, 'hotspots')).locator('.lu-pin').last()
  await mark.click()
  await expect(mark).toHaveAttribute('aria-expanded', 'true')
  await mark.press('Escape')
  await expect(mark).toHaveAttribute('aria-expanded', 'false')
  await expect(mark).toBeFocused()
})
test('workflow movement is bounded, log follow pauses when scrolling up and resumes on demand', async ({
  page,
}) => {
  const board = await sample(page, 'flowcanvas')
  const node = board.locator('.lu-node').nth(1)
  const get = () => node.evaluate((el) => Number.parseFloat(el.style.left))
  const left = await get()
  await drag(page, node, [0.5, 0.5], [1, 0.2], true)
  expect(await get()).toBe(left)
  await node.press('ArrowRight')
  expect(await get()).toBe(left + 5)
  await drag(page, node, [0.5, 0.5], [-0.6, 0.3])
  expect(await get()).toBeLessThan(left)
  const stream = await sample(page, 'logstream')
  for (let k = 0; k < 5; k++) await stream.locator('.lu-console + button').click()
  const region = stream.getByRole('log')
  await expect.poll(() => region.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
  await region.evaluate((el) => (el.scrollTop = 0))
  await expect(region).toHaveAttribute('aria-live', 'off')
  await stream.locator('.lu-console + button').click()
  expect(await region.evaluate((el) => el.scrollTop)).toBe(0)
  await stream.getByRole('button', { name: 'Follow latest' }).click()
  await expect.poll(() => region.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
})
test('zoom anchoring, pointer cancellation, route seeking and the two 24-hour rings', async ({
  page,
}) => {
  const map = await sample(page, 'panzoom')
  const vp = map.locator('.lu-viewport')
  await vp.dblclick({ position: { x: 80, y: 60 } })
  await expect(vp).toHaveAttribute('aria-label', /200%/)
  const place = () =>
    vp
      .locator('div')
      .first()
      .evaluate((el) => el.style.transform)
  const initial = await place()
  await drag(page, vp, [0.54, 0.52], [0.77, 0.8], true)
  expect(await place()).toBe(initial)
  await vp.press('Home')
  await expect(vp).toHaveAttribute('aria-label', /100%/)
  const trace = (await sample(page, 'pathprogress')).getByRole('slider')
  await drag(page, trace, [0.33, 0.47], [0.95, 0.12])
  await expect.poll(async () => Number(await trace.getAttribute('aria-valuenow'))).toBeGreaterThan(90)
  const time = await sample(page, 'timepicker')
  const dial = time.locator('.lu-dial-time')
  await drag(page, dial, [0.75, 0.5], [0.75, 0.5])
  await expect(time.locator('.lu-clock-top button').first()).toHaveText('15')
  await drag(page, dial, [0.5, 0.91], [0.5, 0.91])
  await expect(time.locator('.lu-clock-top button').last()).toHaveText('30')
  await time.locator('.lu-clock-top button').first().click()
  await drag(page, dial, [0.91, 0.5], [0.91, 0.5])
  await expect(time.locator('.lu-clock-top button').first()).toHaveText('03')
})
