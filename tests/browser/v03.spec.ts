import { test, expect, type Page, type Locator } from '@playwright/test'

type Point = [number, number]
async function open(page: Page, name: string, lang = 'en') {
  await page.goto('/?lang=' + lang + '#/components/' + name)
  const sample = page.locator('.sample-area')
  await expect(sample).toBeVisible()
  await sample.scrollIntoViewIfNeeded()
  return sample
}
async function drag(page: Page, node: Locator, [x, y]: Point, [u, v]: Point, cancel = false) {
  await node.scrollIntoViewIfNeeded()
  const rect = (await node.boundingBox())!
  await page.mouse.move(rect.x + rect.width * x, rect.y + rect.height * y)
  if (cancel)
    await node.evaluate((el) =>
      el.addEventListener(
        'pointerdown',
        (e) => el.setAttribute('data-initial-pointer', String((e as PointerEvent).pointerId)),
        { once: true },
      ),
    )
  await page.mouse.down()
  await page.mouse.move(rect.x + rect.width * u, rect.y + rect.height * v, { steps: 8 })
  if (cancel)
    await node.dispatchEvent('pointercancel', {
      pointerId: Number(await node.getAttribute('data-initial-pointer')),
      pointerType: 'mouse',
    })
  await page.mouse.up()
}
async function reading(node: Locator, at = 0) {
  return Number(await node.getByRole('slider').nth(at).getAttribute('aria-valuenow'))
}
test.beforeEach(({ page }) => {
  page.on('pageerror', (err) => {
    throw err
  })
})

test('two-axis controls, vertical faders and scrubbers respond to captured drags', async ({ page }) => {
  const xy = (await open(page, 'xypad')).locator('.lu-xy')
  await drag(page, xy, [0.5, 0.5], [1.12, -0.1])
  expect([await reading(xy), await reading(xy, 1)]).toEqual([100, 100])
  const wheel = (await open(page, 'colorwheel')).locator('.lu-wheel')
  await drag(page, wheel, [0.5, 0.3], [0.9, 0.5])
  expect(Math.abs((await reading(wheel)) - 90)).toBeLessThan(3)
  expect(Math.abs((await reading(wheel, 1)) - 80)).toBeLessThan(3)
  const fader = (await open(page, 'levelfader')).locator('.lu-fader').nth(1)
  await drag(page, fader.getByRole('slider'), [0.5, 0.98], [0.5, -0.05])
  expect(await reading(fader)).toBe(100)
  const scrub = await open(page, 'scrubber')
  const start = await reading(scrub)
  await drag(page, scrub.getByRole('slider'), [0.7, 0.5], [0.25, 0.5])
  expect(await reading(scrub)).toBeGreaterThan(start)
})
test('cover flow and wheel picker keep taps independent of flicks and support long keyboard jumps', async ({
  page,
}) => {
  const tracks = (await open(page, 'coverflow')).locator('.lu-coverflow')
  const selected = tracks.locator('[aria-pressed=true]')
  await selected.press('Home')
  await expect(selected).toHaveAccessibleName(/^01/)
  await selected.press('End')
  await expect(selected).toBeFocused()
  await expect(selected).toHaveAccessibleName(/^05/)
  await drag(page, tracks, [0.48, 0.5], [0.91, 0.5])
  await expect(selected).not.toHaveAccessibleName(/^05/)
  const picker = (await open(page, 'wheelpicker')).getByRole('listbox')
  await picker.press('Home')
  await expect(picker.getByRole('option', { selected: true })).toHaveText(/07/)
  await drag(page, picker, [0.5, 0.56], [0.5, -0.22])
  await expect(picker.getByRole('option', { selected: true })).not.toHaveText(/^07/)
  await picker.press('Home')
  await picker.getByRole('option', { name: /08/ }).click()
  await expect(picker.getByRole('option', { selected: true })).toHaveText(/08/)
})
test('a short slide springs back, a full slide confirms and one keyboard action suffices', async ({
  page,
}) => {
  const sample = await open(page, 'slideconfirm', 'zh')
  const control = sample.locator('.lu-slide button')
  await drag(page, control, [0.09, 0.5], [0.48, 0.5])
  await expect(control).toHaveAttribute('data-done', 'false')
  await expect(control).toHaveAttribute('data-armed', 'false')
  await drag(page, control, [0.08, 0.5], [1.02, 0.5], true)
  await expect(control).toHaveAttribute('data-done', 'false')
  await drag(page, control, [0.08, 0.5], [1.02, 0.5])
  await expect(control).toHaveText('已提交')
  await sample.getByRole('button', { name: '重新体验' }).click()
  await control.press('Enter')
  await expect(control).toHaveText('已提交')
})
test('curve, color stops and transform handles retain precise direct manipulation', async ({ page }) => {
  const curve = (await open(page, 'beziereditor')).locator('.lu-curve')
  const start = await reading(curve)
  await drag(page, curve.locator('.lu-point').first(), [0.5, 0.5], [2, 2])
  expect(await reading(curve)).not.toBe(start)
  const ink = (await open(page, 'gradienteditor')).locator('.lu-stops')
  await drag(page, ink.locator('.lu-stop-track'), [0.52, 0.5], [0.67, 0.5])
  expect(Math.abs((await reading(ink, 1)) - 67)).toBeLessThan(2)
  const art = (await open(page, 'transformbox')).locator('.lu-transform')
  await drag(page, art, [0.5, 0.5], [0.75, 0.75], true)
  expect([await reading(art), await reading(art, 1)]).toEqual([50, 50])
  await drag(page, art, [0.5, 0.5], [0.27, 0.33])
  expect(Math.abs((await reading(art)) - 27)).toBeLessThan(2)
  expect(Math.abs((await reading(art, 1)) - 33)).toBeLessThan(2)
  await art.getByRole('slider').last().press('End')
  expect(await reading(art, 3)).toBe(180)
})
test('swipe and undo, reorder by dragging, then undo the move with the keyboard', async ({ page }) => {
  const mail = await open(page, 'swipeactions', 'zh')
  await drag(page, mail.locator('.lu-swipe-page'), [0.76, 0.48], [0.04, 0.5])
  await expect(mail.locator('.lu-swipe')).toHaveAttribute('data-open', 'true')
  await mail.getByRole('button', { name: '归档' }).click()
  await mail.getByRole('button', { name: '撤销' }).click()
  await expect(mail.locator('.lu-swipe')).toHaveAttribute('data-open', 'false')
  const agenda = await open(page, 'reorderlist', 'zh')
  const handles = agenda.locator('.lu-reorder-handle')
  const first = (await handles.first().boundingBox())!,
    last = (await handles.last().boundingBox())!
  await page.mouse.move(first.x + 10, first.y + 10)
  await page.mouse.down()
  await page.mouse.move(last.x + 10, last.y + last.height / 2, { steps: 12 })
  await expect(agenda.locator('[data-moving="true"]')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await page.mouse.up()
  await expect(agenda.locator('[data-moving="true"]')).toHaveCount(0)
  await expect(handles.first()).toHaveAccessibleName(/挑选照片/)
  await expect(handles.first()).toHaveAttribute('aria-expanded', 'false')
  // Wait for the cancelled rows to finish their return, then drag from the original position.
  await expect
    .poll(async () => Math.abs((await handles.first().boundingBox())!.y - first.y))
    .toBeLessThan(0.5)
  await handles.first().hover({ position: { x: 10, y: 10 } })
  await page.mouse.down()
  await page.mouse.move(last.x + 10, last.y + last.height / 2, { steps: 12 })
  await page.mouse.up()
  await expect(handles.last()).toHaveAccessibleName(/挑选照片/)
  await handles.last().press('Home')
  await expect(handles.first()).toHaveAccessibleName(/挑选照片/)
  await expect(handles.first()).toBeFocused()
})
test('searchable palette filters results, runs a command, restores focus and clears the query', async ({
  page,
}) => {
  const sample = await open(page, 'commandpalette', 'zh')
  const launch = sample.getByRole('button', { name: '打开命令面板' })
  await launch.focus()
  await launch.press('Enter')
  const input = page.getByRole('combobox')
  await expect(input).toBeFocused()
  await input.fill('今日')
  await expect(page.getByRole('option')).toHaveCount(1)
  await input.press('Enter')
  await expect(launch).toBeFocused()
  await expect(sample).toContainText('查看今日任务')
  await launch.press('Enter')
  await expect(input).toHaveValue('')
  await input.press('Escape')
  await expect(launch).toBeFocused()
})
test.describe('Touch input', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 820 } })
  test('a touch tap on a nested target survives pointer capture', async ({ page }) => {
    const picker = (await open(page, 'wheelpicker')).getByRole('listbox')
    await picker.press('Home')
    await picker.getByRole('option', { name: /08/ }).tap()
    await expect(picker.getByRole('option', { selected: true })).toHaveText(/08/)
    const sample = await open(page, 'swipeactions', 'zh')
    await sample.getByRole('button', { name: '邮件操作' }).tap()
    await sample.getByRole('button', { name: '删除' }).tap()
    await expect(sample).toContainText('已删除')
    const slide = (await open(page, 'slideconfirm', 'zh')).locator('.lu-slide button')
    await slide.tap()
    await expect(slide).toHaveAttribute('data-armed', 'true')
    await slide.tap()
    await expect(slide).toHaveText('已提交')
  })
})
