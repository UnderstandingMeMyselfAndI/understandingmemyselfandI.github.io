import { test, expect, andSave, openApp, openLive } from './app.js'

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
  await expect(page.locator('.units__stats')).toHaveText(/log(ged)?1\.5.*logged2\s*0 missed.*alcohol1/)

  await page.locator('.units__chart').getByRole('button', { name: 'Yesterday, actual 0 units' }).click()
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
  await expect(page.getByLabel('Total Units', { exact: true })).toHaveValue('')
  await expect(page.getByLabel('Starting on')).toHaveValue('')
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0)
  expect(await page.locator('#units-panel').innerText()).not.toMatch(/\d/)
  await page.getByRole('button', { name: 'Save target' }).click()
  await expect(page.getByText('Enter the total units, choose day or week')).toBeVisible()

  const today = await page.evaluate(() => new Date().toLocaleDateString('sv-SE'))
  await page.locator('input[name=units]').fill('2')
  await page.getByRole('radio', { name: 'Week' }).check()
  await expect(page.getByLabel('Total Weekly Units')).toHaveValue('2')
  await page.getByRole('radio', { name: 'Day' }).check()
  await expect(page.getByLabel('Total Daily Units')).toHaveValue('2')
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

test('the taper plan logs what someone drank, and compares it with daily and weekly targets', async ({ page }) => {
  await openApp(page, '/units-calculator')
  await openTab(page, 'plan')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Continue' }).click()
  const daysAgo = (days) =>
    page.evaluate((n) => new Date(Date.now() - n * 86_400_000).toLocaleDateString('sv-SE'), days)
  const addTarget = async (units, per, from) => {
    await page.getByRole('button', { name: 'Add a target' }).click()
    await page.locator('input[name=units]').fill(units)
    await page.getByRole('radio', { name: per }).check()
    await page.getByLabel('Starting on').fill(from)
    await andSave(page, () => page.getByRole('button', { name: 'Save target' }).click())
  }
  const row = (name) => page.locator('.units__table tbody tr').filter({ hasText: name })

  await addTarget('9', 'Week', await daysAgo(9))
  await expect(page.locator('.units__table tbody tr')).toHaveCount(2)
  await expect(page.locator('.units__table')).toContainText('Days: 0 logged, 0 missed')
  await addTarget('3', 'Day', await daysAgo(1))
  await page.getByRole('button', { name: '7 days', exact: true }).click()
  await expect(row('Today')).toHaveText(/3Not logged$/)

  await page.locator('#units-log-actual').click()
  await andSave(page, () => page.getByRole('button', { name: /^Double/ }).click())
  await expect(row('Today')).toHaveText(/32$/)
  await expect(row('Yesterday')).toHaveText(/3Not logged$/)
  const bar = page.locator('.units__chart').getByRole('button', { name: 'Today, actual 2 units, target 3 units' })
  await expect(bar).toBeInViewport()
  await page.getByRole('button', { name: 'Weeks' }).click()
  await expect(page.locator('.units__chart button')).toHaveCount(2)

  // It is the same log as the tracker's.
  await page.getByRole('button', { name: "Open today's log" }).click()
  await expect(total(page)).toHaveText('2 units')
})

test('on a preview, an empty log can be filled with test data and cleared again', async ({ page }) => {
  await openApp(page, '/units-calculator')
  const fill = page.getByRole('button', { name: 'Fill with test data' })
  await expect(fill).toHaveCount(0) // not in the calculator
  await openTab(page, 'tracker')
  await andSave(page, () => fill.click())
  await expect(page.getByText('The amounts and targets are not suggestions.')).toBeVisible()
  await openTab(page, 'plan')
  await page.getByRole('checkbox').check() // the warning still comes first
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.locator('.units__targets > li')).toHaveCount(5)
  await page.getByRole('button', { name: 'Weeks' }).click()
  await expect(page.locator('.units__chart button')).toHaveCount(4)
  await andSave(page, () => page.getByRole('button', { name: 'Clear test data' }).click())
  await expect(page.locator('.units__targets')).toHaveCount(0)

  // It is not offered once someone has a log of their own.
  await openTab(page, 'tracker')
  await logDrink(page, /^Single/)
  await expect(fill).toHaveCount(0)
})

test('the live app offers no test data, and sends nothing that someone logs', async ({ page, baseURL }) => {
  const sent = await openLive(page, baseURL, '/units-calculator')
  await page.getByRole('dialog', { name: 'Can we count' }).getByRole('button').first().click()
  await openTab(page, 'tracker')
  await expect(page.getByText('Nothing logged for this day yet.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Fill with test data' })).toHaveCount(0)
  await logDrink(page, /^Half bottle/)
  await expect(total(page)).toHaveText('14 units')
  expect(JSON.stringify(sent)).not.toMatch(/half bottle|drinks|"units"/i)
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
