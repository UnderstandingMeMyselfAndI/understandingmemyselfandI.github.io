import { test, expect, moreTile, openApp, tab } from './app.js'
import { faintText } from './contrast.js'

const button = (page) => page.locator('button.install__button')
// The dialog has a phone and a desktop version, and shows one of them.
const dialog = (page) => page.locator('pwa-install .install-dialog.available').locator('visible=true')

// Newer Chromium can install without an offer. Tests choose what the browser can do.
test.beforeEach(({ page }) =>
  page.addInitScript(() => {
    delete Navigator.prototype.install
  }),
)

/** Chromium does not offer to install in a test, so this makes the same offer. */
const offerInstall = (page, outcome) =>
  page.addInitScript((outcome) => {
    window.addEventListener('load', () => {
      const offer = new Event('beforeinstallprompt', { cancelable: true })
      offer.platforms = ['web']
      offer.userChoice = Promise.resolve({ outcome, platform: 'web' })
      offer.prompt = async () => {
        window.promptsShown = (window.promptsShown ?? 0) + 1
        if (outcome === 'accepted') setTimeout(() => window.dispatchEvent(new Event('appinstalled')))
      }
      window.dispatchEvent(offer)
    })
  }, outcome)

test('installing explains the privacy risk first, then shows the browser prompt', async ({ page, isMobile }) => {
  await offerInstall(page, 'accepted')
  await openApp(page, '/more')
  await expect(page.locator('pwa-install')).toHaveCount(0)
  await moreTile(page, 'Install Ummi').click()
  await expect(page.locator('.install').getByText('name and icon will show on this device')).toBeVisible()
  await expect(button(page)).toBeEnabled()
  await expect(dialog(page)).toHaveCount(0)

  await button(page).click()
  await expect(dialog(page)).toBeInViewport()
  if (!isMobile) await expect(dialog(page).getByText('name and icon will show on this device')).toBeVisible()
  await dialog(page).getByRole('button', { name: 'Install' }).click()
  await expect(page.getByRole('heading', { name: 'Ummi is installed' })).toBeVisible()
  expect(await page.evaluate(() => window.promptsShown)).toBe(1)
})

test('quick exit stays on top of the dialog, Escape or a tap outside closes it, and leaving the screen removes it', async ({ page }) => {
  await offerInstall(page, 'dismissed')
  await openApp(page, '/install')
  await button(page).click()
  await expect(dialog(page)).toBeInViewport()
  const exitOnTop = await page.locator('.quick-exit').evaluate((exit) => {
    const { x, y, width, height } = exit.getBoundingClientRect()
    return exit.contains(document.elementFromPoint(x + width / 2, y + height / 2))
  })
  expect(exitOnTop).toBe(true)
  await page.keyboard.press('Escape')
  await expect(dialog(page)).toHaveCount(0)
  await expect(button(page)).toBeFocused()

  await button(page).click()
  await expect(dialog(page)).toBeInViewport()
  await page.getByText('Before you install').click()
  await expect(dialog(page)).toHaveCount(0)

  await button(page).click()
  await tab(page, 'More').dispatchEvent('click')
  await expect(page.locator('pwa-install')).toHaveCount(0)
  await tab(page, 'SOS').click()
  await expect(page.locator('pwa-install')).toHaveCount(0)
})

test('a browser that cannot install says so', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Android browsers get written steps instead')
  await openApp(page, '/install')
  await expect(page.getByText("This browser can't install Ummi right now")).toBeVisible()
  await expect(button(page)).toHaveCount(0)
})

test('says so when installing fails', async ({ page }) => {
  await page.addInitScript(() => {
    Navigator.prototype.install = () => Promise.reject(new DOMException('', 'DataError'))
  })
  await openApp(page, '/install')
  await button(page).click()
  await dialog(page).getByRole('button', { name: 'Install' }).click()
  await expect(page.getByText("This browser can't install Ummi right now")).toBeVisible()
  await expect(dialog(page)).toHaveCount(0)
})

test('the installed app does not offer to install', async ({ page }) => {
  await page.addInitScript(() => {
    const real = window.matchMedia.bind(window)
    window.matchMedia = (query) => real(query === '(display-mode: fullscreen)' ? 'all' : query)
  })
  await openApp(page, '/more')
  await expect(moreTile(page, 'Settings')).toBeVisible()
  await expect(moreTile(page, 'Install Ummi')).toHaveCount(0)
})

test.describe('on an iPhone', () => {
  test.use({
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',
  })

  test('shows the steps for Add to Home Screen, and warns that the app starts empty', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phone only')
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'maxTouchPoints', { get: () => 5 })
      Object.defineProperty(navigator, 'vendor', { get: () => 'Apple Computer, Inc.' })
    })
    await openApp(page, '/install')
    await expect(page.getByText('the installed app starts empty')).toBeVisible()
    await button(page).click()
    await expect(dialog(page)).toBeInViewport()
    await dialog(page).locator('.action-buttons button').first().click()
    await expect(dialog(page).getByText('Add to Home Screen').first()).toBeVisible()
  })
})

test.describe('in Samsung Internet', () => {
  test.use({
    userAgent:
      'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36',
    permissions: ['clipboard-read', 'clipboard-write'],
  })

  test('sends people to Chrome, because installing there brings up a security warning', async ({ page, baseURL }) => {
    await offerInstall(page, 'accepted')
    await openApp(page, '/install')
    await expect(page.getByText('may show a security warning')).toBeVisible()
    await expect(page.getByText('Ummi will start empty in Chrome')).toBeVisible()
    await expect(page.getByText('name and icon will show on this device')).toBeVisible()
    await expect(button(page)).toHaveCount(0)
    await expect(page.locator('pwa-install')).toHaveCount(0)

    const address = `${baseURL}/install`
    await expect(page.getByRole('link', { name: 'Open in Chrome' })).toHaveAttribute(
      'href',
      `intent://${new URL(baseURL).host}/install#Intent;scheme=http;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(address)};end`,
    )
    await page.getByRole('button', { name: 'Copy link' }).click()
    await expect(page.getByText('Link copied.')).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(address)
  })

  for (const theme of ['light', 'dark']) {
    test(`is easy to read in ${theme}`, async ({ page }) => {
      await page.addInitScript((name) => localStorage.setItem('ummi-theme', name), theme)
      await openApp(page, '/install')
      await expect.poll(() => faintText(page)).toEqual([])
    })
  }
})
