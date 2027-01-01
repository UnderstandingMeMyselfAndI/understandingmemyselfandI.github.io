import { test, expect, openApp } from './app.js'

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

test('a quiz can be played to the end, and then again', async ({ page }) => {
  await openApp(page, '/recovery-quiz')
  for (let game = 0; game < 2; game++) {
    await page.getByRole('button', { name: 'Start Quiz' }).click()
    for (let question = 1; question <= 15; question++) {
      await expect(page.getByText(`${question} of 15`)).toBeVisible()
      await page.locator('.answers-form .option').first().click()
      await page.getByRole('button', { name: 'Submit' }).click()
      await page.getByRole('button', { name: 'Next', exact: true }).click()
    }
    await expect(page.getByRole('heading', { name: 'Final Results' })).toBeVisible()
    await page.getByRole('button', { name: 'Play Again' }).click()
  }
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
