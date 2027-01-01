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
  // The choice on being counted is deleted too, so it is asked again.
  await page.getByRole('button', { name: 'No thanks' }).click()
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

test('the days counter counts seconds live, on one line that does not move', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await openApp(page, '/days-counter')
  await page.getByRole('button', { name: '(0/10)' }).click()
  const tenYearsAgo = await page.evaluate(() => new Date(Date.now() - 3650 * 86_400_000).toISOString().slice(0, 16))
  await page.locator('.days-counter__date-input').fill(tenYearsAgo)

  const times = page.locator('.days-counter__stat-time')
  await expect(times).toHaveCount(3)
  const read = () =>
    times.last().evaluate((el) => ({
      seconds: Number(el.querySelector('.value').textContent.replace(/\D/g, '')),
      width: el.getBoundingClientRect().width,
    }))
  const seen = []
  for (let i = 0; i < 12; i++) {
    seen.push(await read())
    await page.waitForTimeout(300)
  }
  const gone = seen.at(-1).seconds - seen[0].seconds
  expect(gone).toBeGreaterThanOrEqual(3)
  expect(gone).toBeLessThanOrEqual(6)
  expect(new Set(seen.map(({ width }) => Math.round(width * 10))).size).toBe(1)

  const [first, last] = [await times.first().boundingBox(), await times.last().boundingBox()]
  expect(last.y).toBeCloseTo(first.y, 0)
  expect(first.x).toBeGreaterThanOrEqual(0)
  expect(last.x + last.width).toBeLessThanOrEqual(360)
  const number = await page.locator('.days-counter__stat-days .value').boundingBox()
  const label = await page.locator('.days-counter__stat-days .label').boundingBox()
  expect(label.x - (number.x + number.width)).toBeLessThan(16)
  expect(label.x + label.width).toBeLessThanOrEqual(360)
  await expect(page.getByRole('timer')).not.toHaveAttribute('aria-live', /polite|assertive/)
})

for (const width of [320, 360, 390, 1280]) {
  test(`the controls above the wins fit a screen ${width} wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 })
    await openApp(page, '/book-of-small-wins')
    await recordWin(page, 'Made my bed')
    const row = page.locator('.small-wins-overview__tabs')
    const controls = [
      row.getByRole('tab', { name: 'Wins', exact: true }),
      row.getByRole('tab', { name: 'Why Small Wins' }),
      row.getByRole('button', { name: 'Secure' }),
      row.getByLabel('Search wins'),
    ]
    // The longer name it has once a passcode is set.
    await controls[2].evaluate((button) => (button.querySelector('span').textContent = 'Security'))
    controls[2] = row.getByRole('button', { name: 'Security' })
    const boxes = []
    for (const control of controls) boxes.push(await control.boundingBox())
    const list = await page.locator('.small-wins-overview__list').boundingBox()
    for (const box of boxes) {
      expect(box.height).toBeGreaterThanOrEqual(44)
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(list.x + list.width + 1)
    }
    expect(new Set(boxes.map((box) => Math.round(box.y))).size).toBe(1)
    if (width < 350) {
      // Only a symbol, until it is tapped.
      await controls[3].click()
      await expect(controls[0]).toBeHidden()
      expect((await controls[3].boundingBox()).width).toBeGreaterThan(200)
      await controls[3].fill('bed')
      await expect(page.getByRole('button', { name: 'Made my bed, Today' })).toBeVisible()
      await controls[3].fill('')
      await controls[3].blur()
      await expect(controls[0]).toBeVisible()
      return
    }
    const cut = await controls[3].evaluate((input) => {
      const probe = Object.assign(document.createElement('span'), { textContent: input.placeholder })
      probe.style.cssText = `position:absolute;font:${getComputedStyle(input).font}`
      document.body.append(probe)
      const { paddingLeft, paddingRight } = getComputedStyle(input)
      return probe.offsetWidth > input.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight)
    })
    expect(cut).toBe(false)
  })
}
