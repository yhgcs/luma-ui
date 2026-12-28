import { test, expect, type Page, type Locator } from '@playwright/test'

async function move(page: Page, node: Locator, x: number, y: number) {
  const rect = (await node.boundingBox())!
  await page.mouse.move(rect.x + rect.width * x, rect.y + rect.height * y, { steps: 4 })
}
async function open(page: Page, name: string) {
  await page.goto('/#/components/' + name)
  const node = page.locator('.sample-area')
  await expect(node).toBeVisible()
  return node
}
test.beforeEach(({ page }) => {
  page.on('pageerror', (e) => {
    throw Error(e.message)
  })
})

test('spring motion follows the pointer and reduced motion removes spatial effects', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const sample = await open(page, 'tiltcard')
  const card = sample.locator('.lu-tilt')
  await move(page, card, 0.89, 0.29)
  await expect
    .poll(() => card.evaluate((e) => Number(getComputedStyle(e).getPropertyValue('--lu-glow'))))
    .toBeGreaterThan(0.7)
  await page.mouse.move(1, 1)
  await expect
    .poll(() => card.evaluate((e) => Number(getComputedStyle(e).getPropertyValue('--lu-glow'))))
    .toBeLessThan(0.02)
  const magnet = (await open(page, 'magneticbutton')).locator('.lu-magnetic')
  await move(page, magnet, 0.9, 0.48)
  await expect
    .poll(() => magnet.evaluate((e) => parseFloat(getComputedStyle(e).getPropertyValue('--lu-dx'))))
    .toBeGreaterThan(2)
  await magnet.click()
  await expect(magnet).toContainText('已发送')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(magnet).toHaveCSS('translate', 'none')
  await open(page, 'tiltcard')
  await move(page, card, 0.85, 0.25)
  await expect(card.locator('.lu-tilt-plane')).toHaveCSS('transform', 'none')
  await open(page, 'textreveal')
  await expect(sample.locator('.lu-reveal [aria-hidden] span').first()).toHaveCSS(
    'animation-name',
    'none',
  )
})

test('drag, keyboard, menu and bottom sheet gestures preserve state and return focus', async ({
  page,
}) => {
  const sample = await open(page, 'cardstack')
  const deck = sample.locator('.lu-stack-surface')
  await move(page, deck, 0.82, 0.5)
  await page.mouse.down()
  await move(page, deck, 0.18, 0.5)
  await page.mouse.up()
  await expect(sample.locator('[data-depth="0"]')).toHaveText('深海')
  await sample.getByRole('button', { name: '上一张' }).press('ArrowLeft')
  await expect(sample.locator('[data-depth="0"]')).toHaveText('沙丘')
  await open(page, 'flipcard')
  await sample.getByRole('button').press('Space')
  await expect(sample.getByRole('button')).toHaveAccessibleName(/SEAT/)
  await open(page, 'actionmenu')
  const menu = sample.getByRole('button', { name: /选择排序/ })
  await menu.press('ArrowDown')
  await page.keyboard.press('End')
  await expect(page.getByRole('menuitem', { name: '文件名称' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(menu).toContainText('文件名称')
  await expect(menu).toBeFocused()
  await open(page, 'sheet?side=bottom')
  const trigger = sample.getByRole('button', { name: '打开外观设置' })
  await trigger.focus()
  await trigger.press('Enter')
  const dialog = page.getByRole('dialog', { name: '调整壁纸' })
  const slider = dialog.getByRole('slider')
  await slider.press('End')
  await expect(slider).toHaveValue('60')
  const handle = dialog.locator('.lu-pull-tab')
  await handle.hover()
  const box = (await handle.boundingBox())!
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2, box.y + 158, { steps: 6 })
  await page.mouse.up()
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await trigger.press('Enter')
  await expect(slider).toHaveValue('60')
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
})
test('creative controls work inside gallery cards without accidentally opening a link', async ({
  page,
}) => {
  await page.goto('/#/components')
  const slider = page.locator('.sample-RangeSlider')
  await slider.scrollIntoViewIfNeeded()
  const low = slider.getByRole('slider', { name: '最低价格' })
  await low.press('ArrowRight')
  await expect(low).toHaveAttribute('aria-valuenow', '210')
  const dial = page.locator('.sample-Dial [role=slider]')
  await dial.scrollIntoViewIfNeeded()
  await move(page, dial, 0.5, 0.03)
  await page.mouse.down()
  await move(page, dial, 0.92, 0.5)
  await page.mouse.up()
  await expect(dial).toHaveAttribute('aria-valuenow', '83')
  const score = page.locator('.sample-Rating')
  await score.getByRole('radio', { name: '5 星' }).check()
  await expect(score).toContainText('非常喜欢')
  const dock = page.locator('.sample-Dock')
  await dock.getByRole('button', { name: '音乐' }).click()
  await expect(dock.getByRole('button', { name: '音乐' })).toHaveAttribute('aria-pressed', 'true')
  await page.locator('.sample-Reaction button').click()
  await expect(page.locator('.sample-Reaction button')).toContainText('129')
  await expect(page).toHaveURL(/#\/components$/)
})
test.describe('touchscreen', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
  test('tap-to-select and keyboard alternatives work without hover', async ({ page }) => {
    const preview = await open(page, 'cardstack')
    await preview.getByRole('button', { name: '下一张' }).tap()
    await expect(preview.locator('[data-depth="0"]')).toHaveText('深海')
    await open(page, 'colorswatch')
    await preview.getByRole('radio', { name: '珊瑚' }).tap()
    await expect(preview.getByRole('radio', { name: '珊瑚' })).toBeChecked()
    await open(page, 'waveform')
    const waveform = preview.getByRole('slider')
    await waveform.tap({ position: { x: (await waveform.boundingBox())!.width * 0.75, y: 17 } })
    await expect(waveform).toHaveAttribute('aria-valuenow', '45')
    await open(page, 'dock')
    await preview.getByRole('button', { name: '邮件' }).tap()
    await expect(preview).toContainText('邮件')
    await open(page, 'reaction')
    await preview.getByRole('button').tap()
    await expect(preview.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
    await open(page, 'sheet')
    await preview.getByRole('button', { name: '打开外观设置' }).tap()
    await page.getByRole('dialog').getByRole('button', { name: '完成' }).tap()
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })
})

test('release links open a shareable gallery of all additions and preserve category on Back', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: /查看版本更新/ }).click()
  await page.getByRole('link', { name: '新增 20 个组件' }).click()
  await expect(page).toHaveURL(/#\/components\?group=new$/)
  await expect(page.locator('.component')).toHaveCount(20)
  await expect(page.locator('.sample-Button')).toHaveCount(0)
  await expect(page.locator('.sample-Planet')).toBeVisible()
  await page.getByRole('button', { name: '动效', exact: true }).click()
  await expect(page).toHaveURL(/#\/components\?group=motion$/)
  await page.reload()
  await expect(page.locator('.component')).toHaveCount(15)
  await page.getByRole('link', { name: /CardStack 层叠卡组/ }).click()
  await expect(page.locator('h1')).toContainText('CardStack')
  await page.goBack()
  await expect(page.getByRole('button', { name: '动效', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.getByRole('link', { name: /CardStack 层叠卡组/ })).toBeFocused()
  await page.getByRole('button', { name: '全部', exact: true }).click()
  await expect(page).toHaveURL(/#\/components$/)
  await expect(page.locator('.component')).toHaveCount(80)
})
