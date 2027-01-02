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
    ['SOS', '/sos'],
    ['More', '/more'],
    ['Tools', '/tools'],
  ]) {
    await tab(page, name).click()
    await expect(page).toHaveURL(path)
    await expect(tab(page, name)).toHaveAttribute('aria-current', 'page')
  }
})

test('More shows only its buttons, and each section opens on its own', async ({ page }) => {
  await openApp(page, '/more')
  await expect(page.locator('.more .activity')).toHaveCount(0)
  for (const [name, path, content] of [
    ['Lingo & Phrases', '/lingo-and-phrases', page.getByPlaceholder(/Search Lingo/)],
    ['Theme', '/theme', page.getByRole('radio').first()],
    ['Newsletter', '/newsletter', page.getByRole('textbox').first()],
    ['About Ummi', '/footer', page.getByText('Big up yourself,')],
    ['Privacy Policy', '/privacy-policy', page.getByText('Your data and privacy')],
  ]) {
    await moreTile(page, name).click()
    await expect(page).toHaveURL(path)
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible()
    await expect(content).toBeVisible()
    await expect(page.locator('.more__grid')).toHaveCount(0)
    await closeActivity(page)
    await expect(page).toHaveURL('/more')
  }
})

test('Share opens from the title bar of More, clear of the title and quick exit', async ({ page }) => {
  await openApp(page, '/more')
  await page.setViewportSize({ width: 320, height: 568 })
  await expect(moreTile(page, 'Share')).toHaveCount(0)
  const share = page.getByRole('button', { name: 'Share Ummi' })
  const title = await page.getByRole('heading', { name: 'More' }).boundingBox()
  const icon = await share.boundingBox()
  const exit = await page.getByRole('button', { name: 'Quick exit' }).boundingBox()
  expect(title.x + title.width).toBeLessThanOrEqual(icon.x)
  expect(icon.x + icon.width).toBeLessThanOrEqual(exit.x)
  await share.click()
  await expect(page).toHaveURL('/share')
  await expect(page.getByText('scan the QR Code')).toBeVisible()
  await closeActivity(page)
  await expect(page).toHaveURL('/more')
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

for (const path of ['/', '/more', '/sos', '/lingo-and-phrases', '/days-counter', '/book-of-small-wins', '/tools/h-a-l-t-', '/settings']) {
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

for (const path of ['/lingo-and-phrases', '/share', '/newsletter', '/install', '/footer', '/theme']) {
  test(`${path} ends above the tab bar, so its last lines can be read`, async ({ page }) => {
    await openApp(page, path)
    const bar = await page.getByRole('navigation', { name: 'Main' }).boundingBox()
    await expect
      .poll(async () => {
        const { y, height } = await page.locator('.more__section').boundingBox()
        return Math.round(y + height)
      })
      .toBeLessThanOrEqual(Math.round(bar.y))
  })
}
