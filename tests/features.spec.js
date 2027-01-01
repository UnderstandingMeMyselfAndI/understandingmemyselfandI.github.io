import { test, expect, openApp } from './app.js'

test.describe('units calculator', () => {
  // UK units: volume in ml x ABV % / 1000.
  for (const [drink, units] of [
    [/^Pint/, '2.84'],
    [/^Large Glass/, '3.25'],
    [/^Single/, '1.00'],
    [/^Half Bottle/, '14.00'],
    [/^Bottle\s*40/, '28.00'],
  ]) {
    test(`${units} units for ${drink.source.replace(/\W|s\*/g, ' ').trim()}`, async ({ page }) => {
      await openApp(page, '/units-calculator')
      await page.getByRole('button', { name: 'Standard Measures' }).click()
      await page.getByRole('button', { name: drink }).click()
      await expect(page.locator('.ummi-uc__drinks-total')).toContainText(`${units} units`)
    })
  }

  test('adds up several drinks and takes them off again', async ({ page }) => {
    await openApp(page, '/units-calculator')
    const total = page.locator('.ummi-uc__drinks-total')
    await page.locator('#custom-drink-count').fill('2')
    await page.locator('#custom-drink-volume').fill('500')
    await page.locator('#custom-drink-abv').fill('4')
    await page.getByRole('button', { name: 'Add Custom Drink' }).click()
    await expect(total).toContainText('(2 drinks)')
    await expect(total).toContainText('4.00 units')
    await page.locator('.drinks-entry').click()
    await expect(total).toContainText('2.00 units')
  })
})

test('lingo can be searched', async ({ page }) => {
  await openApp(page, '/lingo-and-phrases')
  await page.getByPlaceholder(/Search Lingo/).fill('urge surf')
  await expect(page.locator('#lingo').getByText('Urge Surfing')).toBeVisible()
  await expect(page.locator('#lingo').getByText('Rock Bottom')).toHaveCount(0)
})

test('the Wheel of Life dialogs can be closed', async ({ page }) => {
  await openApp(page, '/wheel-of-life')
  await page.getByRole('button', { name: 'Instructions' }).click()
  await expect(page.getByRole('heading', { name: 'How to use the Wheel of Life' })).toBeInViewport()
  await page.locator('.modal').getByRole('button', { name: 'Close' }).click()
  await expect(page.locator('.modal')).toHaveCount(0)

  // Saving an unfinished wheel explains why it cannot be saved.
  await page.locator('.wol__control-btn').nth(2).click()
  await page.locator('.modal').getByRole('button', { name: 'Okay' }).click()
  await expect(page.locator('.modal')).toHaveCount(0)
})

test('closing a quiz goes back to its start, and closing that leaves it', async ({ page }) => {
  await openApp(page, '/recovery-quiz')
  await page.getByRole('button', { name: 'Start Quiz' }).click()
  await expect(page.getByText('1 of 15')).toBeVisible()
  await page.locator('.activity .close-btn').click()
  await expect(page.getByRole('button', { name: 'Start Quiz' })).toBeVisible()
  await page.locator('.activity .close-btn').click()
  await expect(page).toHaveURL('/')
})

test('a title on two lines keeps its space above, clear of the content', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 740 })
  await openApp(page, '/days-counter')
  const title = page.locator('.activity-header__title')
  const close = page.locator('.activity-header .close-btn')
  await expect(title).toHaveText('Days Counter')
  const oneLine = await title.boundingBox()
  const closeTop = (await close.boundingBox()).y

  for (const path of ['/book-of-small-wins', '/recovery-quiz', '/recovery-timeline']) {
    await page.goto(path)
    await expect(title).not.toHaveText('Days Counter')
    const box = await title.boundingBox()
    expect(box.height, path).toBeGreaterThan(oneLine.height * 1.5)
    expect(Math.abs(box.y - oneLine.y), path).toBeLessThan(1)
    expect((await close.boundingBox()).y, path).toBe(closeTop)
    const bar = await page.locator('.activity-header').boundingBox()
    expect(box.y + box.height, path).toBeLessThan(bar.y + bar.height)
  }
})

test('an empty Days Counter says what it is for', async ({ page }) => {
  await openApp(page, '/days-counter')
  const title = page.getByRole('heading', { name: "See how far you've come" })
  await expect(title).toBeVisible()
  await page.getByRole('button', { name: '(0/10)' }).click()
  await expect(page.locator('.days-counter__title-input')).toBeVisible()
  await expect(title).toBeHidden()
})
