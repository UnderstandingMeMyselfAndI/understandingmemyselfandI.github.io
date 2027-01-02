import { test, expect, openApp, tab, moreTile } from './app.js'

const GOOGLE = /^https:\/\/www\.google\.com/
const exitButton = (page) => page.getByRole('button', { name: 'Quick exit' })

test.beforeEach(async ({ context }) => {
  await context.route(GOOGLE, (route) => route.fulfill({ contentType: 'text/html', body: '<h1>Google</h1>' }))
})

test('leaves for Google with one tap, and Back does not show Ummi again', async ({ page }) => {
  await openApp(page)
  await tab(page, 'More').click()
  await moreTile(page, 'Wheel of Life').click()
  await expect(page).toHaveURL('/wheel-of-life')
  await exitButton(page).click()
  await expect(page).toHaveURL(GOOGLE)

  await page.goBack({ waitUntil: 'commit' }).catch(() => {}) // interrupted by going to Google again
  await expect(page).toHaveURL(GOOGLE)
  await expect(page.getByRole('heading', { name: 'Google' })).toBeVisible()

  // Opening Ummi the normal way still works, and so does Back inside it.
  await page.goto('/more')
  await tab(page, 'SOS').click()
  await page.goBack()
  await expect(page).toHaveURL('/more')
})

test('hides Ummi at once, even when Google is slow', async ({ page, context }) => {
  await context.route(GOOGLE, () => {}) // never answers
  await openApp(page, '/sos')
  // Tap and look in one step, because nothing can be asked of a page that is waiting for the next one.
  const top = await exitButton(page).evaluate((exit) => {
    exit.click()
    const el = document.elementFromPoint(100, 100)
    return { covers: el.getBoundingClientRect().height === window.innerHeight, colour: getComputedStyle(el).backgroundColor }
  })
  expect(top).toEqual({ covers: true, colour: 'rgb(255, 255, 255)' })
})

for (const path of ['/', '/more', '/sos', '/book-of-small-wins', '/days-counter', '/settings', '/recovery-quiz', '/peng-game', '/tools/h-a-l-t-']) {
  test(`${path} has it at the top right, clear of other buttons`, async ({ page }) => {
    await openApp(page, path)
    await expect(exitButton(page)).toBeInViewport({ ratio: 1 })
    await page.waitForLoadState('networkidle')
    const overlapping = await exitButton(page).evaluate((exit) => {
      const a = exit.getBoundingClientRect()
      return [...document.querySelectorAll('button, a, input, h1')]
        .filter((el) => el !== exit && el.checkVisibility())
        .filter((el) => {
          const range = document.createRange()
          range.selectNodeContents(el)
          const b = el.tagName === 'H1' ? range.getBoundingClientRect() : el.getBoundingClientRect()
          return b.width && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
        })
        .map((el) => el.outerHTML.slice(0, 80))
    })
    expect(overlapping).toEqual([])
  })
}

test('is not shown when turned off in settings', async ({ page }) => {
  await openApp(page, '/settings')
  await expect(exitButton(page)).toBeVisible()
  await page.locator('#QuickExit').uncheck()
  await expect(exitButton(page)).toHaveCount(0)
})
