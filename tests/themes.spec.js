import { test, expect, openApp, moreTile, tab } from './app.js'
import { faintText } from './contrast.js'

const useTheme = (page, theme) => page.addInitScript((name) => localStorage.setItem('ummi-theme', name), theme)
const themeOf = (page) => page.evaluate(() => document.documentElement.dataset.theme)
const background = (page, selector) =>
  page.locator(selector).first().evaluate((element) => getComputedStyle(element).backgroundColor)

test('the app starts in full colour, and a chosen theme is still there next time', async ({ page }) => {
  await openApp(page, '/settings')
  await expect(page.getByRole('radio', { name: 'Full colour' })).toBeChecked()
  await expect(page.locator('.backdrop-image').first()).toBeAttached()

  for (const [name, theme] of [
    ['Light', 'light'],
    ['Dark', 'dark'],
    ['Full colour', 'full-colour'],
    ['Light', 'light'],
  ]) {
    await page.getByRole('radio', { name }).check()
    expect(await themeOf(page)).toBe(theme)
  }
  await expect(page.locator('.backdrop-image')).toHaveCount(0)

  await page.reload()
  await expect(page.getByRole('radio', { name: 'Light' })).toBeChecked()
  expect(await background(page, 'body')).toBe('rgb(245, 244, 249)')
})

test('the saved theme is set before the app loads, so the screen does not flash', async ({ page }) => {
  await useTheme(page, 'light')
  await page.route('**/*.js', (route) => route.abort())
  await page.goto('/', { waitUntil: 'commit' })
  await expect.poll(() => themeOf(page)).toBe('light')
  expect(await background(page, 'html')).toBe('rgb(245, 244, 249)')
})

test('a theme name the app does not know falls back to full colour', async ({ page }) => {
  await useTheme(page, 'purple')
  await openApp(page)
  expect(await themeOf(page)).toBe('full-colour')
})

for (const theme of ['light', 'dark', 'full-colour']) {
  test(`Peng is very dark grey in ${theme}`, async ({ page }) => {
    await useTheme(page, theme)
    await openApp(page, '/more')
    await moreTile(page, 'Peng').click()
    await expect(page.locator('.activity-peng-game')).toBeVisible()
    expect(await background(page, '.activity-peng-game')).toBe('rgb(21, 21, 21)')
  })
}

// Full colour is left out: it keeps the app's original colours, some of which are below the standard.
for (const theme of ['light', 'dark']) {
  test(`text is easy to read in ${theme}`, async ({ page }, { project }) => {
    test.skip(project.name === 'desktop', 'the colours are the same at every size')
    test.slow()
    await useTheme(page, theme)
    await openApp(page, '/more')
    const faint = {}
    const check = async (screen) => {
      // Screens fade in, so only text that stays faint counts.
      await expect
        .poll(async () => (faint[screen] = await faintText(page)), { timeout: 5000 })
        .toEqual([])
        .catch(() => {})
    }

    for (const name of ['Wins', 'SOS', 'Days', 'More']) {
      await tab(page, name).click()
      await check(name)
    }
    await tab(page, 'Days').click()
    await page.locator('.activity-days-counter button').filter({ hasText: '0/10' }).first().click()
    await check('A new counter')

    for (const path of [
      '/tools/h-a-l-t-',
      '/lingo-and-phrases',
      '/share',
      '/newsletter',
      '/footer',
      '/privacy-policy',
      '/settings',
      '/recovery-timeline',
      '/wheel-of-life',
      '/units-calculator',
      '/recovery-quiz',
    ]) {
      await page.goto(path)
      await expect(page.locator('.activity').first()).toBeVisible()
      await check(path)
    }
    expect(Object.fromEntries(Object.entries(faint).filter(([, found]) => found.length))).toEqual({})
  })
}
