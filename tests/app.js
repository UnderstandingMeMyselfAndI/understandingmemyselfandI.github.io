import { test as base, expect } from '@playwright/test'

/**
 * Every test gets a new, empty browser with the internet blocked, so nothing reaches Google or
 * YouTube. `external` lists what the app tried to reach. An uncaught error in the app fails the test.
 */
export const test = base.extend({
  external: [
    async ({ context, baseURL }, run) => {
      const requests = []
      await context.route(
        (url) => url.origin !== baseURL,
        (route) => {
          requests.push(route.request().url())
          return route.abort()
        },
      )
      await run(requests)
    },
    { auto: true },
  ],
  pageErrors: [
    async ({ page }, run) => {
      const errors = []
      page.on('pageerror', (error) => errors.push(error.message))
      await run(errors)
      expect(errors, 'uncaught errors in the app').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }

/** Opens the app as someone who has confirmed their age and refused cookies. */
export async function openApp(page, path = '/') {
  await page.goto(path)
  await page.getByRole('button', { name: 'Yes', exact: true }).click()
  await page.getByRole('button', { name: 'Reject All' }).click()
  await expect(page.getByText('Our Cookies')).toBeHidden()
}

export const tab = (page, name) =>
  page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name, exact: true })

export const moreTile = (page, name) => page.locator('.more__grid').getByRole('button', { name })

export const closeActivity = (page) => page.locator('.activity .close-btn').first().click()
