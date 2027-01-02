import { test, expect, openApp, moreTile, tab } from './app.js'
import { faintText } from './contrast.js'

const useTheme = (page, theme) => page.addInitScript((name) => localStorage.setItem('ummi-theme', name), theme)
const themeOf = (page) => page.evaluate(() => document.documentElement.dataset.theme)
const background = (page, selector) =>
  page.locator(selector).first().evaluate((element) => getComputedStyle(element).backgroundColor)

test('the app starts in full colour, and a chosen theme is still there next time', async ({ page }) => {
  await openApp(page, '/more')
  await moreTile(page, 'Theme').click()
  await expect(page).toHaveURL('/theme')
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
  expect(await background(page, 'body')).toBe('rgb(245, 245, 245)')
})

test('the saved theme is set before the app loads, so the screen does not flash', async ({ page }) => {
  await useTheme(page, 'light')
  await page.route('**/*.js', (route) => route.abort())
  await page.goto('/', { waitUntil: 'commit' })
  await expect.poll(() => themeOf(page)).toBe('light')
  expect(await background(page, 'html')).toBe('rgb(245, 245, 245)')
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

test('the Add Counter button turns orange under a mouse, in full colour only', async ({ page }, { project }) => {
  test.skip(project.name === 'phone', 'a phone has no mouse')
  const button = '.days-counter__add-another-btn'
  await openApp(page, '/days-counter')
  for (const [theme, isOrange] of [['full-colour', true], ['dark', false], ['light', false]]) {
    await page.evaluate((name) => (document.documentElement.dataset.theme = name), theme)
    await page.locator(button).hover()
    await page.waitForTimeout(600) // the colour fades in
    expect((await background(page, button)) === 'rgb(209, 145, 7)', theme).toBe(isOrange)
  }
})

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
      '/install',
      '/newsletter',
      '/footer',
      '/privacy-policy',
      '/settings',
      '/theme',
      '/recovery-timeline',
      '/wheel-of-life',
      '/units-calculator',
      '/recovery-quiz',
      '/ride-the-wave',
      '/urge-log',
      '/slip-plan',
      '/future-me',
      '/good-things-to-do',
      '/three-good-things',
      '/puzzle-break',
    ]) {
      await page.goto(path)
      await expect(page.locator('.activity').first()).toBeVisible()
      await check(path)
    }

    await page.goto('/ride-the-wave')
    await page.getByRole('radio', { name: '8', exact: true }).check()
    await check('A chosen strength')
    await page.getByRole('button', { name: 'Start', exact: true }).click()
    await check('Riding')
    await page.goto('/slip-plan')
    await page.getByRole('button', { name: /After a slip/ }).click()
    await check('After a slip')
    for (const [path, name] of [
      ['/urge-log', 'Log an urge'],
      ['/future-me', 'Set a target'],
      ['/good-things-to-do', 'Give me ideas'],
      ['/three-good-things', 'Write today’s'],
      ['/puzzle-break', 'Start'],
    ]) {
      await page.goto(path)
      await page.getByRole('button', { name }).click()
      await check(name)
    }

    await page.goto('/units-calculator')
    for (const name of ['tracker', 'plan']) {
      await page.locator(`#units-tab-${name}`).click()
      await check(`Units ${name}`)
    }
    await page.getByRole('checkbox').check()
    await page.getByRole('button', { name: 'Continue' }).click()
    await page.getByRole('button', { name: 'Make a plan' }).click()
    await check('A new plan')
    await page.getByRole('button', { name: 'Cancel' }).click()
    await page.getByRole('button', { name: 'Fill with test data' }).click()
    await page.getByRole('button', { name: '30 days' }).click()
    await check('A plan with every kind of day')
    await page.getByRole('button', { name: 'Change plan' }).click()
    await page.getByLabel('Starting on').fill('2099-01-01')
    await page.getByRole('button', { name: 'See the targets' }).click()
    await check('Checking a plan')
    expect(Object.fromEntries(Object.entries(faint).filter(([, found]) => found.length))).toEqual({})
  })
}

test('the snackbar is orange with dark text in every theme, and clear of quick exit', async ({ page }) => {
  for (const theme of ['light', 'dark', 'full-colour']) {
    await page.addInitScript((value) => localStorage.setItem('ummi-theme', value), theme)
    if (theme === 'light') await openApp(page, '/tools/h-a-l-t-')
    else await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
    await page.getByText(/^(Add|Remove)$/).click()
    const snackbar = page.locator('.snackbar-alert')
    await expect(snackbar).toHaveCSS('background-color', 'rgb(240, 165, 43)')
    await expect(snackbar).toHaveCSS('color', 'rgb(27, 27, 31)')
    await expect(snackbar).toHaveCSS('border-radius', '4px')
    const exit = await page.getByRole('button', { name: 'Quick exit' }).boundingBox()
    await expect.poll(async () => (await snackbar.boundingBox()).y).toBeGreaterThanOrEqual(exit.y + exit.height)
  }
})

test('features that are off stand out in settings in every theme, with a label and not only colour', async ({ page }) => {
  await openApp(page, '/settings')
  const row = (name) => page.locator('.settings__group-row').filter({ has: page.getByRole('checkbox', { name, exact: true }) })
  const quiz = row('Enable Quiz')
  await expect(page.locator('.settings__off')).toHaveCount(0)
  // Sharing how you use the app is a free choice, so nothing nudges people to turn it on.
  await expect(row('Share how you use Ummi').getByRole('checkbox')).not.toBeChecked()

  const height = (await quiz.boundingBox()).height
  await quiz.getByRole('checkbox').uncheck()
  await expect(page.locator('.settings__off')).toHaveCount(1)
  await expect(quiz.getByText('Off', { exact: true })).toBeVisible()
  expect((await quiz.boundingBox()).height).toBeCloseTo(height, 0)

  for (const theme of ['light', 'dark', 'full-colour']) {
    await page.evaluate((name) => {
      document.documentElement.dataset.theme = name
      document.body.classList.toggle('light', name === 'light')
      document.body.classList.toggle('dark', name !== 'light')
    }, theme)
    await quiz.scrollIntoViewIfNeeded()
    const look = (locator) => locator.evaluate((el) => getComputedStyle(el).borderTopColor + getComputedStyle(el).backgroundColor)
    expect(await look(quiz), theme).not.toBe(await look(row('Enable Wheel of Life')))
    const faint = (await faintText(page)).filter(({ where, text }) => /^Off$|Quiz/.test(text) && !where.includes('title'))
    if (theme !== 'full-colour') expect(faint, theme).toEqual([])
  }

  await quiz.getByRole('checkbox').check()
  await expect(page.locator('.settings__off')).toHaveCount(0)
})

test('the light theme uses grey, not blue, for its buttons and blocks', async ({ page }) => {
  await useTheme(page, 'light')
  await openApp(page, '/sos')
  for (const selector of ['.sos__btn', '.toolbar', 'body']) {
    const [red, green, blue] = (await background(page, selector)).match(/\d+/g)
    expect([green, blue]).toEqual([red, red])
  }
})

test('scroll bars are slim, without arrows, and in the colours of the theme', async ({ page }) => {
  const bar = () =>
    page.locator('.main').evaluate((main) => {
      const style = (part) => getComputedStyle(main, `::-webkit-scrollbar${part}`)
      return { width: style('').width, arrows: style('-button').display, thumb: style('-thumb').backgroundColor }
    })
  await openApp(page, '/theme')
  const thumbs = new Set()
  for (const theme of ['full-colour', 'light', 'dark']) {
    await page.locator(`input[name=theme][value=${theme}]`).click()
    await expect(page.locator(`input[name=theme][value=${theme}]`)).toBeChecked()
    const { width, arrows, thumb } = await bar()
    expect({ width, arrows }).toEqual({ width: '6px', arrows: 'none' })
    thumbs.add(thumb)
  }
  expect(thumbs.size).toBe(3)
})
