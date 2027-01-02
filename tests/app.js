import { test as base, expect } from '@playwright/test'

/**
 * Every test gets a new, empty browser with the internet blocked, so nothing reaches Google or
 * YouTube. `external` lists what the app tried to reach. An uncaught error in the app fails the test, and
 * so does anything that the content security policy in `csp.js` does not allow.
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
  policyReports: [
    async ({ context }, run) => {
      const reports = []
      await context.exposeBinding('reportPolicy', (_source, report) => reports.push(report))
      await context.addInitScript(() => {
        document.addEventListener('securitypolicyviolation', (event) => {
          window.reportPolicy(`${event.effectiveDirective}: ${event.blockedURI} on ${location.pathname}`)
        })
      })
      await run(reports)
      expect(reports, 'not allowed by the content security policy, see csp.js').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }

/**
 * Opens the app as someone who has confirmed their age and refused to be counted. They have already been
 * offered to lock the app, so that dialog does not open during the test. For that, pass `{ offered: false }`.
 */
export async function openApp(page, path = '/', { offered = true } = {}) {
  await page.goto(path)
  await page.getByRole('button', { name: 'Yes', exact: true }).click()
  await page.getByRole('button', { name: 'No thanks' }).click()
  await expect(page.getByRole('dialog', { name: 'Can we count' })).toBeHidden()
  if (offered) await page.evaluate(() => localStorage.setItem('ummi.security.offeredAt', '1'))
}

/** Shows the app at its real address, the only one that is counted, and collects what it sends to Umami. */
export async function openLive(page, baseURL, path) {
  const sent = []
  await page.route('https://app.ummi.now/**', async (route) => {
    const response = await route.fetch({ url: route.request().url().replace('https://app.ummi.now', baseURL) })
    await route.fulfill({ response })
  })
  await page.route('https://gateway.umami.is/**', (route) => {
    sent.push(route.request().postDataJSON().payload)
    return route.fulfill({ json: {}, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } })
  })
  await page.goto(`https://app.ummi.now${path}`)
  await page.getByRole('button', { name: 'Yes', exact: true }).click()
  return sent
}

export const tab = (page, name) =>
  page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name, exact: true })

export const moreTile = (page, name) => page.locator('.more__grid').getByRole('button', { name })

/** Sets a passcode from the Secure dialog, which must be open. */
export async function choosePasscode(page, passcode) {
  await page.getByRole('button', { name: /^Passcode/ }).click()
  await page.getByLabel(/^Passcode/).fill(passcode)
  await page.getByLabel('Confirm Passcode', { exact: true }).fill(passcode)
  await page.locator('.pc-form').getByRole('button', { name: 'Secure' }).click()
}

export const closeActivity = (page) => page.locator('.activity .close-btn').first().click()

/** What is on disk in the settings store, including encrypted records, as text to compare. */
const readSettings = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const open = indexedDB.open('ummi-db')
        open.onerror = () => reject(open.error)
        open.onsuccess = () => {
          const all = open.result.transaction('settings').objectStore('settings').getAll()
          all.onerror = () => reject(all.error)
          all.onsuccess = () => {
            open.result.close()
            const bytes = (value) => (ArrayBuffer.isView(value) ? [...value] : [...new Uint8Array(value)])
            resolve(
              JSON.stringify(all.result, (_key, value) =>
                value instanceof ArrayBuffer || ArrayBuffer.isView(value) ? bytes(value) : value,
              ),
            )
          }
        }
      }),
  )

async function settledSettings(page) {
  let last
  await expect(async () => {
    const previous = last
    last = await readSettings(page)
    expect(last).toBe(previous)
  }).toPass({ intervals: [250] })
  return last
}

/**
 * Does something that changes a setting or counter, and waits until it is on disk. The app saves in the
 * background with nothing on screen to say so, and a test can leave the page faster than a person can.
 */
export async function andSave(page, action) {
  const before = await settledSettings(page)
  await action()
  await expect.poll(() => readSettings(page)).not.toBe(before)
  await settledSettings(page)
}
