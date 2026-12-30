import { test, expect, andSave, openApp, tab } from './app.js'

const PASSCODE = '482915'
const heading = (page) => page.getByRole('heading', { name: 'Enter passcode' })

async function recordWin(page, title) {
  await page.getByRole('button', { name: 'Record a win' }).first().click()
  await page.getByLabel('What was the win?').fill(title)
  await page.getByRole('button', { name: 'Done' }).click()
  await expect(page.getByRole('button', { name: `${title}, Today` })).toBeVisible()
}

async function unlock(page, passcode) {
  await expect(heading(page)).toBeVisible()
  await page.keyboard.type(passcode)
  await page.getByRole('button', { name: 'Unlock', exact: true }).click()
}

test('a win is still there after closing the app', async ({ page }) => {
  await openApp(page, '/book-of-small-wins')
  await recordWin(page, 'Walked for ten minutes')
  await page.reload()
  await expect(page.getByText('Walked for ten minutes')).toBeVisible()
})

test('Done keeps the last words typed when a win is edited', async ({ page }) => {
  await openApp(page, '/book-of-small-wins')
  await recordWin(page, 'Rang a friend')
  await page.getByRole('button', { name: 'Rang a friend, Today' }).click()
  await page.getByLabel('What was the win?').fill('Rang a friend and went out')
  await page.getByRole('button', { name: 'Done' }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Rang a friend and went out, Today' })).toBeVisible()
})

test('an unfinished win is kept when switching tab', async ({ page }) => {
  await openApp(page, '/book-of-small-wins')
  await page.getByRole('button', { name: 'Record a win' }).first().click()
  await page.getByLabel('What was the win?').fill('Asked for help')
  await tab(page, 'Tools').click()
  await tab(page, 'Wins').click()
  await expect(page.getByText('Asked for help')).toBeVisible()
})

test('a passcode locks the wins, refuses a wrong code and opens with the right one', async ({ page }) => {
  await openApp(page, '/book-of-small-wins')
  await page.getByRole('button', { name: 'Secure', exact: true }).click()
  await page.getByLabel(/^Passcode/).fill(PASSCODE)
  await page.getByLabel('Confirm Passcode', { exact: true }).fill(PASSCODE)
  await page.locator('.pc-form').getByRole('button', { name: 'Secure' }).click()
  await page.locator('.pc-dialog__actions').getByRole('button', { name: 'Close' }).click()
  await recordWin(page, 'Made my bed')

  await page.reload()
  await expect(heading(page)).toBeVisible()
  await expect(page.getByText('Made my bed')).toHaveCount(0)
  await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0)

  await unlock(page, '000000')
  await expect(page.getByText('Incorrect passcode')).toBeVisible()
  await expect(heading(page)).toBeVisible()

  await unlock(page, PASSCODE)
  await expect(page.getByText('Made my bed')).toBeVisible()
})

test('a days counter counts the days and the money, and is kept', async ({ page }) => {
  await openApp(page, '/days-counter')
  await page.getByRole('button', { name: '(0/10)' }).click()
  await page.getByPlaceholder(/./).first().fill('Alcohol')

  const start = await page.evaluate(() => {
    const date = new Date(Date.now() - 10 * 86_400_000 - 3_600_000)
    return new Date(date - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
  })
  await page.locator('.days-counter__date-input').fill(start)
  await andSave(page, () => page.locator('.days-counter__cost-input').fill('5'))

  const check = async () => {
    await expect(page.locator('.days-counter__title-input')).toHaveValue('Alcohol')
    await expect(page.locator('.days-counter__stat-days .value')).toHaveText('10')
    await expect(page.locator('.days-counter__total-value')).toContainText('50')
  }
  await check()
  await page.reload()
  await check()

  // The tab bar must not cover the button for adding another counter.
  const button = await page.getByRole('button', { name: '(1/10)' }).boundingBox()
  const tabs = await page.getByRole('navigation', { name: 'Main' }).boundingBox()
  expect(button.y + button.height).toBeLessThanOrEqual(tabs.y)
})

test('deleting my data removes wins and counters', async ({ page }) => {
  await openApp(page, '/book-of-small-wins')
  await recordWin(page, 'Drank some water')
  await tab(page, 'Days').click()
  await andSave(page, () => page.getByRole('button', { name: '(0/10)' }).click())
  await expect(page.getByRole('button', { name: '(1/10)' })).toBeVisible()

  await page.goto('/settings')
  await page.locator('.settings .btn-delete').click()
  const reloaded = page.waitForEvent('load')
  await page.locator('.modal .confirm').click()
  await reloaded

  // Deleting everything also forgets the age check.
  await page.goto('/book-of-small-wins')
  await page.getByRole('button', { name: 'Yes', exact: true }).click()
  await expect(page.getByText('No wins recorded yet')).toBeVisible()
  await expect(page.getByText('Drank some water')).toHaveCount(0)
  await tab(page, 'Days').click()
  await expect(page.getByRole('button', { name: '(0/10)' })).toBeVisible()
})

test('turning a feature off hides it, and it stays off', async ({ page }) => {
  await openApp(page, '/settings')
  await andSave(page, () => page.locator('#DaysCounter').uncheck())
  await page.goto('/more')
  await expect(tab(page, 'More')).toBeVisible()
  await expect(tab(page, 'Days')).toHaveCount(0)
})
