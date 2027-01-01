import { test, expect, andSave, openApp } from './app.js'

const total = (page) => page.locator('.units__total-value')
const openTab = (page, name) => page.locator(`#units-tab-${name}`).click()
const addDrink = async (page, name) => {
  await page.locator('#units-add-drink').click()
  await page.getByRole('button', { name }).click()
}
const logDrink = (page, name) => andSave(page, () => addDrink(page, name))

test.describe('the calculator on its own', () => {
  // UK units: volume in ml x ABV % / 1000.
  for (const [drink, units] of [
    [/^Pint/, '2.8'],
    [/^Large glass/, '3.3'],
    [/^Single/, '1'],
    [/^Half bottle/, '14'],
    [/^Bottle\s*700/, '28'],
  ]) {
    test(`${units} units for ${drink.source.replace(/\W|s\*/g, ' ').trim()}`, async ({ page }) => {
      await openApp(page, '/units-calculator')
      await addDrink(page, drink)
      await expect(total(page)).toHaveText(new RegExp(`^${units.replace('.', '\\.')} units?$`))
    })
  }

  test('adds up several drinks, takes them off again and keeps nothing', async ({ page }) => {
    await openApp(page, '/units-calculator')
    await expect(page.getByText('extremely dangerous')).toHaveCount(0)
    await page.locator('#units-add-drink').click()
    await page.getByRole('button', { name: 'More', exact: true }).click()
    await page.getByLabel('Volume (ml)').fill('500')
    await page.getByLabel('Strength (ABV %)').fill('4,5')
    await page.getByRole('button', { name: 'Add this drink' }).click()
    await expect(total(page)).toHaveText('4.5 units')
    await page.getByRole('button', { name: 'One less Drink' }).click()
    await expect(total(page)).toHaveText('2.3 units')
    await page.reload()
    await expect(total(page)).toHaveText('0 units')
    await openTab(page, 'tracker')
    await expect(page.getByText('Nothing logged for this day yet.')).toBeVisible()
  })

  test('says what is missing from a drink', async ({ page }) => {
    await openApp(page, '/units-calculator')
    await page.locator('#units-add-drink').click()
    await page.getByRole('button', { name: 'Add this drink' }).click()
    await expect(page.getByRole('alert').filter({ hasText: 'Enter the volume' })).toBeVisible()
  })
})

test('the tracker keeps drinks for each day, and shows them in the history', async ({ page }) => {
  await openApp(page, '/units-calculator')
  await addDrink(page, /^Single/)
  await andSave(page, () => page.getByRole('button', { name: "Add to today's log" }).click())
  await expect(page.locator('#units-tab-tracker')).toHaveAttribute('aria-selected', 'true')
  await logDrink(page, /^Double/)
  await expect(total(page)).toHaveText('3 units')

  await page.getByRole('button', { name: 'Previous day' }).click()
  await andSave(page, () => page.getByRole('button', { name: 'No alcohol this day' }).click())
  await page.reload()
  await openTab(page, 'tracker')
  await expect(total(page)).toHaveText('3 units')
  await expect(page.getByRole('button', { name: 'Next day' })).toBeDisabled()
  await expect(page.locator('.units__stats')).toHaveText(/log(ged)?1\.5.*logged2.*alcohol1/)

  await page.locator('.units__chart').getByRole('button', { name: 'Yesterday: 0 units' }).click()
  await expect(page.getByText('You logged this as a day without alcohol.')).toBeVisible()
})

test('the taper planner warns first, suggests nothing and follows the targets someone sets', async ({ page }) => {
  await openApp(page, '/units-calculator')
  await openTab(page, 'plan')
  await expect(page.getByRole('heading', { name: 'Cutting down fast is extremely dangerous' })).toBeVisible()
  await expect(page.getByText('Ummi does not give medical advice. This planner')).toBeVisible()
  await expect(page.getByRole('link', { name: /Emergency numbers/ })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Add a target' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled()
  await page.getByRole('checkbox').check()
  await andSave(page, () => page.getByRole('button', { name: 'Continue' }).click())

  // No amount, period or date is filled in, and no number appears anywhere on the planner.
  await page.getByRole('button', { name: 'Add a target' }).click()
  await expect(page.getByLabel('Units', { exact: true }).last()).toHaveValue('')
  await expect(page.getByLabel('Starting on')).toHaveValue('')
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0)
  expect(await page.locator('#units-panel').innerText()).not.toMatch(/\d/)
  await page.getByRole('button', { name: 'Save target' }).click()
  await expect(page.getByText('Enter the units, choose day or week')).toBeVisible()

  const today = await page.evaluate(() => new Date().toLocaleDateString('sv-SE'))
  await page.locator('input[name=units]').fill('2')
  await page.getByRole('radio', { name: 'Day' }).check()
  await page.getByLabel('Starting on').fill(today)
  await andSave(page, () => page.getByRole('button', { name: 'Save target' }).click())
  await expect(page.locator('.units__targets')).toContainText('2 units a day')
  // The warning stays once there are targets.
  await expect(page.getByRole('heading', { name: 'Cutting down fast is extremely dangerous' })).toBeVisible()

  await openTab(page, 'tracker')
  await expect(page.getByText('Your target: 2 units for the day')).toBeVisible()
  await logDrink(page, /^Double/)
  await expect(page.getByText('Within the target you set')).toBeVisible()
  await logDrink(page, /^Single/)
  await expect(page.getByText('Above the target you set')).toBeVisible()

  await page.reload()
  await openTab(page, 'plan')
  await page.getByRole('button', { name: /^Delete the target/ }).click()
  await andSave(page, () => page.locator('.dialog .confirm').click())
  await expect(page.locator('.units__targets')).toHaveCount(0)
})

for (const width of [320, 1280]) {
  test(`nothing is cut off on a screen ${width} wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 })
    await openApp(page, '/units-calculator')
    for (const name of ['calculator', 'tracker', 'plan']) {
      await openTab(page, name)
      const over = await page.locator('.units').evaluate((el) => el.scrollWidth - el.clientWidth)
      expect(over, name).toBeLessThanOrEqual(0)
    }
  })
}
