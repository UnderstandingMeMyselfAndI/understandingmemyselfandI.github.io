import { test, expect, openApp, tab, moreTile, closeActivity } from './app.js'

// Every feature that opens full screen from More: address, title, and class name where it differs.
const FEATURES = [
  ['recovery-timeline', 'Recovery Timeline'],
  ['wheel-of-life', 'Wheel of Life'],
  ['units-calculator', 'Units Calculator'],
  ['recovery-quiz', 'The Recovery Quiz!', 'quiz'],
  ['peng-game', 'Peng'],
  ['wallpaper-gallery', 'Wallpapers'],
  ['settings', 'Settings'],
]

test('the tabs switch screens and mark where you are', async ({ page }) => {
  await openApp(page)
  for (const [name, path] of [
    ['Wins', '/book-of-small-wins'],
    ['Days', '/days-counter'],
    ['More', '/more'],
    ['Tools', '/tools'],
  ]) {
    await tab(page, name).click()
    await expect(page).toHaveURL(path)
    await expect(tab(page, name)).toHaveAttribute('aria-current', 'page')
  }
})

test('the back button returns to the screen before', async ({ page }) => {
  await openApp(page)
  await tab(page, 'More').click()
  await tab(page, 'Days').click()
  await expect(page).toHaveURL('/days-counter')
  await page.goBack()
  await expect(page).toHaveURL('/more')
  await expect(tab(page, 'More')).toHaveAttribute('aria-current', 'page')
})

for (const [url, title, name = url] of FEATURES) {
  test(`${title} opens from More and closes back to it`, async ({ page }) => {
    await openApp(page)
    await tab(page, 'More').click()
    await moreTile(page, title).click()
    await expect(page).toHaveURL(`/${url}`)
    await expect(page.locator(`.activity-${name}`).first()).toBeVisible()
    // The timeline asks first, because it describes withdrawal.
    if (url === 'recovery-timeline') await page.getByRole('button', { name: 'I understand' }).click()
    await closeActivity(page)
    await expect(page).toHaveURL('/more')
  })
}

for (const path of ['/', '/more', '/days-counter', '/book-of-small-wins', '/tools/h-a-l-t-', '/settings']) {
  test(`${path} fits the width of the screen`, async ({ page }) => {
    await openApp(page, path)
    await page.waitForLoadState('networkidle')
    const { content, screen } = await page.evaluate(() => ({
      content: document.documentElement.scrollWidth,
      screen: document.documentElement.clientWidth,
    }))
    expect(content).toBeLessThanOrEqual(screen)
  })
}
