import { test, expect, openApp, moreTile } from './app.js'
import { FEATURE_TOURS } from '../src/data/featureTours.js'

const FEATURES = {
  1: '/tools',
  2: '/days-counter',
  5: '/units-calculator',
  6: '/wallpaper-gallery',
  13: '/lingo-and-phrases',
  21: '/recovery-timeline',
  22: '/wheel-of-life',
  23: '/recovery-quiz',
  24: '/peng-game',
  25: '/book-of-small-wins',
  27: '/sos',
}
// What a new person has not got yet, so the tour explains it without pointing at anything.
const NOT_THERE_YET = [
  'Look back', 'Find a win', 'Name it and set the date', 'What it cost you', "What you've saved",
]

const openTour = (page) => page.getByRole('button', { name: 'Show me around' }).click()

/** Anything that is not a helper of the tour, such as a question to agree to first, is answered here. */
async function openFeature(page, id) {
  await openApp(page, FEATURES[id])
  if (id === '21') await page.getByRole('button', { name: /I understand/ }).click()
}

test('every feature with a tour is tested', () => {
  expect(Object.keys(FEATURES)).toEqual(Object.keys(FEATURE_TOURS))
})

for (const [id, path] of Object.entries(FEATURES)) {
  test(`the tour of ${path.slice(1)} can be followed to the end`, async ({ page }) => {
    await openFeature(page, id)
    await openTour(page)
    const tour = page.locator('.tour')
    const steps = FEATURE_TOURS[id]
    for (const [i, { title, target }] of steps.entries()) {
      await expect(tour.getByRole('heading', { name: title, exact: true })).toBeVisible()
      await expect(tour.locator('.tour__card')).toBeInViewport({ ratio: 1 })
      const pointing = tour.locator('.tour__spotlight:not(.tour__spotlight--none)')
      await expect(pointing, title).toHaveCount(target && !NOT_THERE_YET.includes(title) ? 1 : 0)
      await tour.getByRole('button', { name: i === steps.length - 1 ? 'Done' : 'Next' }).click()
    }
    await expect(tour).toHaveCount(0)
    await expect(page).toHaveURL(path)
  })
}

test('the days counter tour points at the counter once there is one', async ({ page }) => {
  await openApp(page, '/days-counter')
  await page.locator('.days-counter__add-another-btn').click()
  await expect(page.locator('[data-current]')).toBeVisible()
  await openTour(page)
  const lit = page.locator('.tour__spotlight:not(.tour__spotlight--none)')
  for (let i = 0; i < 4; i++) {
    await expect(lit).toHaveCount(1)
    await page.getByRole('button', { name: 'Next', exact: true }).click()
  }
  await expect(lit).toHaveCount(0)
})

test('going back ends the tour of a feature', async ({ page }) => {
  await openApp(page, '/more')
  await moreTile(page, 'Units Calculator').click()
  await openTour(page)
  await expect(page.locator('.tour__card')).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL('/more')
  await expect(page.locator('.tour')).toHaveCount(0)
})

test('the tour pauses a game of Peng, and its keys do not reach the game', async ({ page }) => {
  await openApp(page, '/peng-game')
  await openTour(page)
  await expect(page.getByRole('button', { name: 'Next' })).toBeFocused()
  await page.keyboard.press('Space')
  await expect(page.getByRole('heading', { name: 'Start and pause' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.pause-button')).toBeDisabled() // no game was started

  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await openTour(page)
  await page.keyboard.press('Escape')
  await expect(page.locator('.pause-button')).toHaveText('Resume')
})
