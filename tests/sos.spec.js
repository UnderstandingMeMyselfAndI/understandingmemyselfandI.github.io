import { test, expect, andSave, openApp, tab } from './app.js'

const PASSCODE = '482915'
const helpline = (page) => page.getByRole('link', { name: /Find a helpline/ })

async function addPerson(page, name, phone) {
  await page.getByRole('button', { name: 'Add a person' }).click()
  await page.getByLabel('Name', { exact: true }).fill(name)
  await page.getByLabel('Phone number').fill(phone)
  await andSave(page, () => page.getByRole('button', { name: 'Save', exact: true }).click())
}

test('people added to SOS can be called and texted, changed and removed', async ({ page }) => {
  await openApp(page)
  await tab(page, 'SOS').click()
  await expect(page).toHaveURL('/sos')
  await expect(helpline(page)).toHaveAttribute('href', 'https://findahelpline.com')

  await page.getByRole('button', { name: 'Add a person' }).click()
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.getByRole('alert')).toHaveText('Add a name and a phone number.')
  await page.getByRole('button', { name: 'Cancel' }).click()

  await addPerson(page, 'Sam', '+44 7700 900-123')
  await page.reload()
  await expect(page.getByRole('link', { name: 'Call Sam' })).toHaveAttribute('href', 'tel:+447700900123')
  await expect(page.getByRole('link', { name: 'Text Sam' })).toHaveAttribute('href', 'sms:+447700900123')

  await page.getByRole('button', { name: 'Edit Sam' }).click()
  await page.getByLabel('Name', { exact: true }).fill('Alex')
  await andSave(page, () => page.getByRole('button', { name: 'Save', exact: true }).click())
  await expect(page.getByRole('link', { name: 'Call Alex' })).toBeVisible()

  await page.getByRole('button', { name: 'Edit Alex' }).click()
  await andSave(page, () => page.getByRole('button', { name: 'Remove' }).click())
  await page.reload()
  await expect(page.getByRole('button', { name: 'Add a person' })).toBeVisible()
  await expect(page.getByText('Alex')).toHaveCount(0)
})

test('tools and features added to SOS open from it and close back to it', async ({ page }) => {
  await openApp(page, '/sos')
  await page.getByRole('button', { name: 'Choose what helps' }).click()
  await page.getByLabel('H.A.L.T.', { exact: true }).check()
  await page.getByLabel('Wheel of Life').check()
  await andSave(page, () => page.getByLabel('Recovery Timeline').check())
  await page.getByRole('button', { name: 'Done' }).click()
  await page.reload()

  await page.getByRole('button', { name: 'H.A.L.T.' }).click()
  await expect(page).toHaveURL('/tools/h-a-l-t-')
  await page.locator('.activity .close-btn').first().click()
  await expect(page).toHaveURL('/sos')

  await page.getByRole('button', { name: 'Wheel of Life' }).click()
  await expect(page).toHaveURL('/wheel-of-life')
  await page.locator('.activity .close-btn').first().click()
  await expect(page).toHaveURL('/sos')
})

test('help opens without the passcode, and shows nothing personal', async ({ page }) => {
  await openApp(page, '/sos')
  await addPerson(page, 'Sam', '07700900123')
  await tab(page, 'Wins').click()
  await page.getByRole('button', { name: 'Secure', exact: true }).click()
  await page.getByLabel(/^Passcode/).fill(PASSCODE)
  await page.getByLabel('Confirm Passcode', { exact: true }).fill(PASSCODE)
  await page.locator('.pc-form').getByRole('button', { name: 'Secure' }).click()
  await page.locator('.pc-dialog__actions').getByRole('button', { name: 'Close' }).click()

  await page.reload()
  await expect(page.getByRole('heading', { name: 'Enter Passcode' })).toBeVisible()
  await expect(helpline(page)).toHaveCount(0)
  await page.getByRole('button', { name: 'Get help now' }).click()
  await expect(helpline(page)).toBeVisible()
  await expect(page.getByText('Sam')).toHaveCount(0)
  await page.getByRole('button', { name: 'Back' }).click()
  await expect(helpline(page)).toHaveCount(0)

  await page.getByLabel('Passcode', { exact: true }).fill(PASSCODE)
  await page.getByRole('button', { name: 'Unlock', exact: true }).click()
  await tab(page, 'SOS').click()
  await expect(page.getByRole('link', { name: 'Call Sam' })).toBeVisible()
})

test('what helps comes first, and the helpline is in view without scrolling', async ({ page }) => {
  await openApp(page, '/sos')
  await expect(page.getByRole('heading', { level: 2 }).first()).toHaveText('What helps me')
  const link = await helpline(page).boundingBox()
  const tabs = await page.getByRole('navigation', { name: 'Main' }).boundingBox()
  expect(link.y + link.height).toBeLessThanOrEqual(tabs.y)
})
