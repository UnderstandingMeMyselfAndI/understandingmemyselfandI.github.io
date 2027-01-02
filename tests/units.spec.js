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

const daysFromNow = (page, days) =>
  page.evaluate((n) => {
    const date = new Date()
    date.setDate(date.getDate() + n)
    return date.toLocaleDateString('sv-SE')
  }, days)
const openPlanner = async (page) => {
  await openTab(page, 'plan')
  await page.getByRole('checkbox').check()
  await andSave(page, () => page.getByRole('button', { name: 'Continue' }).click())
}
const fillPlan = async (page, { per, unit, from, ...numbers }) => {
  if (per) await page.getByRole('radio', { name: per, exact: true }).check()
  if (unit) await page.getByRole('radio', { name: unit, exact: true }).check()
  for (const [name, value] of Object.entries(numbers)) await page.locator(`input[name=${name}]`).fill(value)
  if (from) await page.getByLabel('Starting on').fill(from)
}
const review = (page) => page.getByRole('button', { name: 'See the targets' }).click()
const savePlan = (page) => andSave(page, () => page.getByRole('button', { name: 'Save plan' }).click())
const makePlan = async (page, plan) => {
  await page.getByRole('button', { name: 'Make a plan' }).click()
  await fillPlan(page, plan)
  await review(page)
  await savePlan(page)
}
const steps = (page) => page.locator('.units__schedule strong')

test('the taper planner warns first, suggests nothing and shows every target before saving', async ({ page }) => {
  await openApp(page, '/units-calculator')
  await openTab(page, 'plan')
  const warning = page.getByRole('heading', { name: 'Cutting down fast is extremely dangerous' })
  await expect(warning).toBeVisible()
  await expect(page.getByText('Ummi does not give medical advice. This planner')).toBeVisible()
  await expect(page.getByRole('link', { name: /Emergency numbers/ })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Make a plan' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled()
  await openPlanner(page)

  // Nothing is filled in or chosen, and no number appears anywhere on the planner.
  await page.getByRole('button', { name: 'Make a plan' }).click()
  const fields = page.locator('.units__form input:not([type=radio])')
  await expect(fields).toHaveCount(5)
  for (const field of await fields.all()) {
    await expect(field).toHaveValue('')
    await expect(field).not.toHaveAttribute('placeholder')
  }
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0)
  expect(await page.locator('#units-panel').innerText()).not.toMatch(/\d/)
  await review(page)
  await expect(page.getByText('Fill in every field')).toBeVisible()

  await expect(page.getByLabel('Starting amount (Total Units)')).toBeVisible()
  await fillPlan(page, { per: 'Week' })
  await expect(page.getByLabel('Starting amount (Total Weekly Units)')).toBeVisible()
  await expect(page.getByRole('radio', { name: 'Days' })).toHaveCount(0)
  await fillPlan(page, { per: 'Day', unit: 'Days', amount: '3', reduceBy: '1', every: '2', goal: '0' })
  await expect(page.getByLabel('Starting amount (Total Daily Units)')).toHaveValue('3')
  await page.getByLabel('Starting on').fill(await daysFromNow(page, 0))
  await review(page)

  await expect(steps(page)).toHaveText(['3 units a day', '2 units a day', '1 unit a day', '0 units a day'])
  await expect(page.locator('.units__review')).toContainText('extremely dangerous and not advised')
  await page.getByRole('button', { name: 'Go back and edit' }).click()
  await fillPlan(page, { goal: '1' })
  await review(page)
  await savePlan(page)
  await expect(page.getByText('Target now: 3 units a day')).toBeVisible()
  await expect(page.getByText('You chose: reduce by 1 every 2 days, down to 1.')).toBeVisible()
  await expect(warning).toBeVisible() // stays once there is a plan

  await openTab(page, 'tracker')
  await expect(page.getByText('Your target: 3 units for the day')).toBeVisible()
  await logDrink(page, /^Double/)
  await expect(page.getByText('Within the target you set')).toBeVisible()
  await logDrink(page, /^Double/)
  await expect(page.getByText('Above the target you set')).toBeVisible()
})

test('a taper plan can be paused, resumed, changed and deleted', async ({ page }) => {
  await openApp(page, '/units-calculator')
  await openPlanner(page)
  const plan = { per: 'Day', unit: 'Weeks', amount: '9', reduceBy: '2', every: '1', goal: '4' }
  await makePlan(page, { ...plan, from: await daysFromNow(page, -8) })
  await expect(page.getByText('Target now: 7 units a day')).toBeVisible()

  await andSave(page, () => page.getByRole('button', { name: 'Pause plan' }).click())
  await page.reload()
  await openTab(page, 'plan')
  await expect(page.getByText('Paused. Your target stays as it is')).toBeVisible()
  await expect(steps(page)).toHaveCount(2)
  await page.getByRole('button', { name: 'Resume plan' }).click()
  await expect(page.getByText('Your target stays at 7 units a day until')).toBeVisible()
  await expect(steps(page)).toHaveText(['5 units a day', '4 units a day'])
  await andSave(page, () => page.getByRole('button', { name: 'Resume plan' }).click())
  await expect(page.getByText(/^Next: 5 units a day/)).toBeVisible()

  // A change goes on from the target of today, and leaves the past alone.
  await page.getByRole('button', { name: 'Change plan' }).click()
  await expect(page.locator('input[name=amount]')).toHaveValue('7')
  await expect(page.getByLabel('Starting on')).toHaveValue('')
  await fillPlan(page, { amount: '8', from: await daysFromNow(page, -1) })
  await review(page)
  await expect(page.getByText('a change can start today or later')).toBeVisible()
  await fillPlan(page, { from: await daysFromNow(page, 0) })
  await review(page)
  await savePlan(page)
  await expect(page.getByText('Target now: 8 units a day')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Yesterday, not logged, target 7 units' })).toBeVisible()

  await page.getByRole('button', { name: 'Delete plan' }).click()
  await andSave(page, () => page.locator('.dialog .confirm').click())
  await expect(page.getByRole('button', { name: 'Make a plan' })).toBeVisible()
})

test('the taper plan logs what someone drank, and compares it with daily and weekly targets', async ({ page }) => {
  await openApp(page, '/units-calculator')
  await openPlanner(page)
  const row = (name) => page.locator('.units__table tbody tr').filter({ hasText: name })

  await makePlan(page, { per: 'Week', amount: '9', reduceBy: '3', every: '1', goal: '3', from: await daysFromNow(page, -9) })
  await expect(page.locator('.units__table tbody tr')).toHaveCount(2)
  await expect(page.locator('.units__table')).toContainText('Days: 0 logged, 0 missed')
  await page.getByRole('button', { name: 'Change plan' }).click()
  await fillPlan(page, { per: 'Day', amount: '3', reduceBy: '1', goal: '1', from: await daysFromNow(page, 0) })
  await review(page)
  await savePlan(page)
  await page.getByRole('button', { name: '7 days', exact: true }).click()
  await expect(row('Today')).toHaveText(/3Not logged$/)

  await page.locator('#units-log-actual').click()
  await andSave(page, () => page.getByRole('button', { name: /^Double/ }).click())
  await expect(row('Today')).toHaveText(/32$/)
  const bar = page.locator('.units__chart').getByRole('button', { name: 'Today, actual 2 units, target 3 units' })
  await expect(bar).toBeInViewport()
  await page.getByRole('button', { name: 'Weeks' }).click()
  await expect(page.locator('.units__chart button')).toHaveCount(2)

  // It is the same log as the tracker's.
  await page.getByRole('button', { name: "Open today's log" }).click()
  await expect(total(page)).toHaveText('2 units')
})

test('a day of 0 units and a missed day look different, and a missed day can be filled in', async ({ page }) => {
  await openApp(page, '/units-calculator')
  await openTab(page, 'tracker')
  await expect(total(page)).toHaveText('No amount yet')
  await logDrink(page, /^Single/)
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Previous day' }).click()
  await andSave(page, () => page.getByRole('button', { name: 'No alcohol this day' }).click())
  await expect(total(page)).toHaveText('0 units')
  await expect(total(page).locator('.units__sign--zero')).toBeVisible()

  const chart = page.locator('.units__chart')
  await expect(chart.locator('.units__sign--zero')).toHaveCount(1)
  await expect(chart.locator('.units__sign--missed')).toHaveCount(2)
  await expect(page.locator('.units__legend')).toHaveText(/0 units.*Missed/)
  await page.getByRole('button', { name: 'Yesterday Missed, tap to fill in' }).click()
  await expect(total(page)).toHaveText('?Missed')
  await logDrink(page, /^Double/)
  await expect(chart.locator('.units__sign--missed')).toHaveCount(1)

  // A weekly total says that a day is missing, and leads to it.
  await openPlanner(page)
  await makePlan(page, { per: 'Week', amount: '9', reduceBy: '3', every: '1', goal: '3', from: await daysFromNow(page, -3) })
  await expect(page.locator('.units__table')).toContainText('3May be too low')
  await expect(page.locator('.units__legend')).toContainText('Has missed days')
  await page.getByRole('button', { name: /^Fill in/ }).click()
  await expect(total(page)).toHaveText('?Missed')
  await page.getByRole('button', { name: 'Next day' }).click()
  await expect(page.getByText('1 day was missed, so this total may be too low.')).toBeVisible()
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
  await expect(steps(page)).toHaveCount(6)
  // Every kind of day is in it, and looks different in the graph and the table.
  await page.getByRole('button', { name: '30 days' }).click()
  await expect(page.locator('.units__legend')).toHaveText(/Actual.*Your target.*No daily target.*0 units.*Missed/)
  for (const place of ['.units__chart .units__bar--untargeted', '.units__table .units__sign--untargeted']) {
    await expect(page.locator(place).first()).toBeVisible()
  }
  for (const sign of ['zero', 'missed']) {
    await expect(page.locator(`.units__chart .units__sign--${sign}`).first()).toBeVisible()
    await expect(page.locator(`.units__table .units__sign--${sign}`).first()).toBeVisible()
  }
  await expect(page.locator('.units__table tr.is-missing')).toHaveCount(2)
  await page.getByRole('button', { name: 'Weeks' }).click()
  await expect(page.locator('.units__chart button')).toHaveCount(4)
  await andSave(page, () => page.getByRole('button', { name: 'Clear test data' }).click())
  await expect(page.getByRole('button', { name: 'Make a plan' })).toBeVisible()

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
