import { test, expect, openApp, tab } from './app.js'

test.use({ serviceWorkers: 'allow' })

test('works with no connection after the first visit', async ({ page, context }) => {
  test.slow() // The first visit downloads the whole app.
  await page.goto('/')
  await page.waitForFunction(async () => (await navigator.serviceWorker.ready).active.state === 'activated')
  await context.setOffline(true)

  await openApp(page, '/tools/h-a-l-t-')
  await expect(page.locator('.acronym-explained__word').first()).toHaveText('Hungry')
  await page.locator('.acronym-explained .close-btn').click()
  await tab(page, 'Days').click()
  await expect(page.getByRole('button', { name: '(0/10)' })).toBeVisible()
})
