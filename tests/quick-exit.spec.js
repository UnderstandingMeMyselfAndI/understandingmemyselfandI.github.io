import { test, expect, openApp } from './app.js'

test.beforeEach(async ({ context }) => {
  await context.route(/^https:\/\/google\.com/, (route) =>
    route.fulfill({ contentType: 'text/html', body: '<h1>Google</h1>' }),
  )
})

test('leaves for Google after the explanation', async ({ page }) => {
  await openApp(page)
  await page.locator('.exit-wrap').click()
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page).toHaveURL(/^https:\/\/google\.com/)
})

test('is not shown when turned off in settings', async ({ page }) => {
  await openApp(page, '/settings')
  await expect(page.locator('.exit-wrap')).toBeVisible()
  await page.locator('#QuickExit').uncheck()
  await expect(page.locator('.exit-wrap')).toHaveCount(0)
})
