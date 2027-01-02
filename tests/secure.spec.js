import { test, expect, andSave, choosePasscode, moreTile, openApp, openLive, tab } from './app.js'

const offer = (page) => page.getByText("You've added something personal")
const options = (page) => page.locator('.pc-dialog__menu').getByRole('button')
const notNow = (page) => page.getByRole('button', { name: 'Not now' })
const QUIET_MS = 2500 // longer than the app waits for someone to stop typing and tapping

async function recordWin(page, title) {
  await page.getByRole('button', { name: 'Record a win' }).first().click()
  await page.getByLabel('What was the win?').fill(title)
  await page.getByRole('button', { name: 'Done' }).click()
  await expect(page.getByRole('button', { name: `${title}, Today` })).toBeVisible()
}

/** Every way to give Ummi personal information. */
const GIVING = {
  'a win': async (page) => {
    await page.goto('/book-of-small-wins')
    await recordWin(page, 'Made my bed')
  },
  'a days counter': async (page) => {
    await page.goto('/days-counter')
    await page.getByRole('button', { name: '(0/10)' }).click()
    await page.getByPlaceholder(/./).first().fill('Alcohol')
    await page.locator('.days-counter__title-input').blur()
  },
  'someone to call': async (page) => {
    await page.goto('/sos')
    await page.getByRole('button', { name: 'Add a person' }).click()
    await page.getByLabel('Name', { exact: true }).fill('Sam')
    await page.getByLabel('Phone number').fill('07700900123')
    await page.getByRole('button', { name: 'Save', exact: true }).click()
  },
  'a quiz score': (page) => playQuiz(page, { record: true }),
  'a drink': async (page) => {
    await page.goto('/units-calculator')
    await page.locator('#units-add-drink').click()
    await page.getByRole('button', { name: /^Pint/ }).click()
  },
  'an urge': async (page) => {
    await page.goto('/urge-log')
    await page.getByRole('button', { name: 'Log an urge' }).click()
    await page.getByRole('group', { name: 'How strong was it?' }).getByRole('radio', { name: '7', exact: true }).check()
    await page.getByRole('button', { name: 'Save' }).click()
  },
  'a slip plan': async (page) => {
    await page.goto('/slip-plan')
    await page.getByRole('button', { name: 'Write my plan' }).click()
    await page.getByLabel('Who I’ll reach').fill('Sam')
    await page.getByRole('button', { name: 'Save' }).click()
  },
  'a target': async (page) => {
    await page.goto('/future-me')
    await page.getByRole('button', { name: 'Set a target' }).click()
    await page.getByLabel('What’s your target?').fill('Swim every week')
    await page.getByRole('button', { name: 'Save' }).click()
  },
  'a plan for something good': async (page) => {
    await page.goto('/good-things-to-do')
    await page.getByRole('button', { name: 'Plan something good' }).click()
    await page.getByLabel('What will you do?').fill('Feed the ducks')
    await page.getByRole('button', { name: 'Save' }).click()
  },
  'a good thing': async (page) => {
    await page.goto('/three-good-things')
    await page.getByRole('button', { name: 'Write today’s' }).click()
    await page.getByRole('textbox', { name: 'Good thing 1' }).fill('Hot toast')
    await page.getByRole('button', { name: 'Save' }).click()
  },
}

/** Plays a whole quiz with "Record my scores" on or off. */
async function playQuiz(page, { record }) {
  await page.goto(new URL('/recovery-quiz', page.url()).href) // also when the app is at its real address
  await page.getByLabel('Record my scores').setChecked(record)
  await page.getByRole('button', { name: 'Start Quiz' }).click()
  for (let i = 0; i < 15; i++) {
    await expect(page.getByText(`${i + 1} of 15`)).toBeVisible()
    await page.locator('.answers-form label').first().click()
    await page.getByRole('button', { name: 'Submit' }).click()
    await page.getByRole('button', { name: 'Next' }).click()
  }
  await expect(page.getByText('Final Results')).toBeVisible()
}

for (const [what, give] of Object.entries(GIVING)) {
  test(`after ${what} is added, Ummi offers once to lock itself`, async ({ page }) => {
    await openApp(page, '/more', { offered: false })
    await give(page)
    await expect(offer(page)).toBeVisible()
    await expect(options(page)).toHaveText([/^Passcode/, /^Biometrics/])
    await notNow(page).click()
    await expect(offer(page)).toBeHidden()

    await page.goto('/book-of-small-wins')
    await recordWin(page, 'Drank some water')
    await page.waitForTimeout(QUIET_MS)
    await expect(offer(page)).toBeHidden()
  })
}

test('a quiz score that is not recorded brings up no offer, and none is ever sent to Umami', async ({ page, baseURL }) => {
  const sent = await openLive(page, baseURL, '/recovery-quiz')
  await andSave(page, () => page.getByRole('button', { name: 'Yes, I agree' }).click())
  await playQuiz(page, { record: false })
  await page.waitForTimeout(QUIET_MS)
  await expect(offer(page)).toBeHidden()

  await playQuiz(page, { record: true })
  const completed = () => sent.filter(({ name }) => name === 'quiz_complete')
  await expect.poll(completed).toHaveLength(2)
  for (const payload of completed()) {
    expect(Object.keys(payload).sort()).toEqual(['hostname', 'language', 'name', 'referrer', 'screen', 'url', 'website'])
  }
})

test('recorded quiz scores are encrypted, and still there after closing the app', async ({ page }) => {
  await openApp(page, '/recovery-quiz')
  await andSave(page, () => playQuiz(page, { record: true }))
  expect(await page.evaluate(() => localStorage.getItem('ummi-quiz'))).toBeNull()
  await page.reload()
  await page.getByRole('button', { name: 'Stats' }).click()
  await expect(page.getByRole('heading', { name: 'Your Progress' })).toBeVisible()
})

test('the offer waits while someone is still typing', async ({ page }) => {
  await openApp(page, '/book-of-small-wins', { offered: false })
  await page.getByRole('button', { name: 'Record a win' }).first().click()
  await page.getByLabel('What was the win?').fill('Asked for help')
  await page.waitForTimeout(QUIET_MS)
  await expect(offer(page)).toBeHidden()
  await page.getByRole('button', { name: 'Done' }).click()
  await expect(offer(page)).toBeVisible()
})

test('a passcode can be set from the offer, and someone who has one is not asked', async ({ page }) => {
  await openApp(page, '/book-of-small-wins', { offered: false })
  await recordWin(page, 'Made my bed')
  await expect(offer(page)).toBeVisible()
  await choosePasscode(page, '482915')
  await expect(page.getByText('Passcode is now set.')).toBeVisible()
  await page.locator('.pc-dialog__actions').getByRole('button', { name: 'Close' }).click()
  await page.evaluate(() => localStorage.removeItem('ummi.security.offeredAt'))
  await recordWin(page, 'Rang a friend')
  await page.waitForTimeout(QUIET_MS)
  await expect(offer(page)).toBeHidden()
})

test('using Ummi without giving anything personal brings up no offer', async ({ page }) => {
  await openApp(page, '/days-counter', { offered: false })
  await page.getByRole('button', { name: '(0/10)' }).click() // an empty counter
  await tab(page, 'Tools').click()
  await page.waitForTimeout(QUIET_MS)
  await expect(offer(page)).toBeHidden()
})

test('the Book of Small Wins has no security button, and Secure is under More', async ({ page }) => {
  await openApp(page, '/book-of-small-wins')
  await expect(page.getByRole('tab', { name: 'Wins', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: /Secur/ })).toHaveCount(0)
  await tab(page, 'More').click()
  await expect(moreTile(page, 'Passcode')).toHaveCount(0)
  await moreTile(page, 'Secure').click()
  await expect(page.getByRole('heading', { name: 'Secure', exact: true })).toBeVisible()
  await expect(options(page)).toHaveText([/^Passcode/, /^Biometrics/])
})

test('choosing biometrics sets a passcode first', async ({ page }) => {
  await page.addInitScript(() => {
    window.PublicKeyCredential ??= class {}
    window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable = async () => true
  })
  await openApp(page, '/more')
  await moreTile(page, 'Secure').click()
  await page.getByRole('button', { name: /^Biometrics/ }).click()
  await page.getByLabel(/^Passcode/).fill('482915')
  await page.getByLabel('Confirm Passcode', { exact: true }).fill('482915')
  await page.locator('.pc-form').getByRole('button', { name: 'Secure' }).click()
  await expect(page.getByRole('heading', { name: 'Enable Biometric Unlock' })).toBeVisible()
})
