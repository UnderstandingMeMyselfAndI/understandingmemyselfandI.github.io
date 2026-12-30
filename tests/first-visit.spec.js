import { test, expect, andSave, openApp, moreTile } from './app.js'

test('asks for age before showing anything, and remembers the answer', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('dialog', { name: 'Age Verification' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0)

  await andSave(page, () => page.getByRole('button', { name: 'Yes', exact: true }).click())
  await expect(page.getByRole('heading', { name: 'Welcome to Ummi' })).toBeVisible()

  await page.reload()
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible()
  await expect(page.getByRole('dialog', { name: 'Age Verification' })).toHaveCount(0)
})

test('sends someone under 18 away from the app', async ({ page, external }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'No', exact: true }).click()
  await expect.poll(() => external).toContainEqual(expect.stringMatching(/^https:\/\/google\.com/))
})

test('contacts no outside service before a choice on cookies, or after refusing', async ({ page, external }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Yes', exact: true }).click()
  await expect(page.getByText('Our Cookies')).toBeVisible()
  expect(external).toEqual([])

  await page.getByRole('button', { name: 'Reject All' }).click()
  await page.reload()
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible()
  await expect(page.getByText('Our Cookies')).toBeHidden()
  await page.waitForLoadState('networkidle')
  expect(external).toEqual([])
})

test('loads analytics only after cookies are accepted', async ({ page, external }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Yes', exact: true }).click()
  await page.getByRole('button', { name: 'Accept All' }).click()
  await expect.poll(() => external).toContainEqual(expect.stringContaining('googletagmanager.com'))
})

test('the optional tour can be followed to the end', async ({ page }) => {
  await openApp(page)
  await page.getByRole('button', { name: 'Take a quick tour' }).click()
  const tour = page.getByRole('dialog')
  const titles = [
    'The tools', 'Why the odd names?', 'Your own tools', 'Book of Small Wins', 'SOS', 'Days Counter', 'More',
    'Recovery Timeline', 'Wheel of Life', 'Units Calculator', 'Lingo & Phrases', 'Take your mind off it',
    'Passcode', 'Quick exit',
  ]
  for (const title of titles) {
    await expect(tour.getByRole('heading', { name: title, exact: true })).toBeVisible()
    // The card must not cover what it is talking about, except the list of tools, which fills the screen.
    if (!['The tools', 'Why the odd names?'].includes(title)) {
      await expect(async () => {
        const card = await page.locator('.tour__card').boundingBox()
        const lit = await page.locator('.tour__spotlight').boundingBox()
        expect(lit.height).toBeGreaterThan(20)
        expect(card.y >= lit.y + lit.height || card.y + card.height <= lit.y || card.x >= lit.x + lit.width).toBe(true)
      }).toPass()
    }
    await page.getByRole('button', { name: 'Next' }).click()
  }
  await expect(tour.getByRole('heading', { name: "That's it" })).toBeVisible()
  await page.getByRole('button', { name: 'Done' }).click()
  await expect(tour).toBeHidden()
  await expect(page).toHaveURL('/tools')
})

test('the tour leaves out features that are off, and can be skipped at any step', async ({ page }) => {
  await openApp(page, '/settings')
  await andSave(page, () => page.locator('#DaysCounter').uncheck())
  await page.goto('/more')
  await moreTile(page, 'Take a quick tour').click()
  await expect(page.getByText('1 / 14')).toBeVisible()
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'More', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Skip' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page).toHaveURL('/more')
})

test('scrolling down turns "Understanding" and "Myself", and going back up plays the opening again', async ({ page }) => {
  await openApp(page)
  const understanding = page.locator('.header__w0w')
  const word = page.locator('.header__w0')
  const height = async () => (await understanding.boundingBox()).height
  await expect(word).toHaveCSS('opacity', '1')
  const upright = await height()

  await page.locator('.main').evaluate((main) => main.scrollTo(0, 200))
  await expect(word).toHaveCSS('color', 'rgb(255, 165, 8)')
  await expect.poll(height).toBeGreaterThan(upright * 5)

  await page.locator('.main').evaluate((main) => main.scrollTo(0, 0))
  await expect(word).toHaveCSS('opacity', '0') // starting again
  await expect(word).toHaveCSS('opacity', '1')
  await expect.poll(height).toBeCloseTo(upright, 0)
})
