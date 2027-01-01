import { test, expect, andSave, openApp, moreTile, tab } from './app.js'

const PASSCODE = '482915'
const heading = (page) => page.getByRole('heading', { name: 'Enter passcode' })
const helpline = (page) => page.getByRole('link', { name: /Find a helpline/ })
const press = async (page, keys) => {
  for (const key of keys) await page.getByRole('button', { name: key, exact: true }).click()
}

async function setPasscode(page) {
  await page.goto('/more')
  await moreTile(page, 'Passcode').click()
  await page.getByLabel(/^Passcode/).fill(PASSCODE)
  await page.getByLabel('Confirm Passcode', { exact: true }).fill(PASSCODE)
  await page.locator('.pc-form').getByRole('button', { name: 'Secure' }).click()
  await page.locator('.pc-dialog__actions').getByRole('button', { name: 'Close' }).click()
}

/** Everything someone could see, hear from a screen reader, or read in the tab and the address. */
const givesAway = (page) =>
  page.evaluate(() => {
    const attributes = [...document.body.querySelectorAll('*')].flatMap((el) =>
      ['aria-label', 'title', 'alt', 'placeholder', 'src', 'href'].map((name) => el.getAttribute(name) ?? ''),
    )
    const icon = document.querySelector('link[rel="icon"]').getAttribute('href')
    const all = [document.title, location.pathname, icon, document.getElementById('root').textContent, ...attributes]
    return all.filter((text) => /ummi|recover|addict|sober|small win|counter|tool|lingo|wheel|understanding|sos\b|\/bgs\//i.test(text))
  })

test('More has a Passcode button, for setting one up and then for its options', async ({ page }) => {
  await openApp(page, '/more')
  await setPasscode(page)
  await moreTile(page, 'Passcode').click()
  await expect(page.getByRole('heading', { name: 'Passcode Settings' })).toBeVisible()
  await expect(page.getByText('looks like a calculator')).toBeVisible()
})

for (const path of ['/book-of-small-wins', '/tools/h-a-l-t-', '/sos']) {
  test(`locked at ${path}, nothing says what the app is, and unlocking goes back there`, async ({ page }) => {
    await openApp(page, '/more')
    await setPasscode(page)
    await page.goto(path)
    await expect(heading(page)).toBeVisible()
    await expect(page).toHaveTitle('Calculator')
    await expect(page).toHaveURL('/')
    expect(await givesAway(page)).toEqual([])

    await press(page, [...PASSCODE, 'Unlock'])
    await expect(heading(page)).toHaveCount(0)
    await expect(page).toHaveURL(path)
    await expect(page).toHaveTitle(/Ummi/)
  })
}

test('Lock now hides the screen that was open, and Back does not show its address', async ({ page }) => {
  await openApp(page, '/more')
  await setPasscode(page)
  await page.reload()
  await press(page, [...PASSCODE, 'Unlock'])
  await tab(page, 'Days').click()
  await tab(page, 'More').click()
  await moreTile(page, 'Passcode').click()
  await page.getByRole('button', { name: /^Lock now/ }).click()
  await expect(heading(page)).toBeVisible()
  await expect(page).toHaveURL('/')
  await page.goBack()
  await expect(page).toHaveURL('/')
  await expect(page).toHaveTitle('Calculator')
  expect(await givesAway(page)).toEqual([])
  await press(page, [...PASSCODE, 'Unlock'])
  await expect(page.locator('.more__grid')).toBeVisible()
})

test('a wrong passcode says so, and typing on a keyboard works', async ({ page }) => {
  await openApp(page, '/more')
  await setPasscode(page)
  await page.reload()
  await press(page, ['1', '2', '3', 'Delete last digit'])
  await expect(page.getByLabel('Passcode: 2 entered')).toBeVisible()
  await press(page, ['Show passcode'])
  await expect(page.getByLabel('Passcode: 2 entered')).toHaveText('12')
  await press(page, ['Clear', '1', '1', '1', '1', '1', '1', 'Unlock'])
  await expect(page.getByText('Incorrect passcode')).toBeVisible()
  await page.keyboard.type(PASSCODE)
  await page.keyboard.press('Enter')
  await expect(page.locator('.more__grid')).toBeVisible()
})

test('helplines open without the passcode, and name nobody', async ({ page }) => {
  await openApp(page, '/sos')
  await page.getByRole('button', { name: 'Add a person' }).click()
  await page.getByLabel('Name', { exact: true }).fill('Sam')
  await page.getByLabel('Phone number').fill('07700900123')
  await andSave(page, () => page.getByRole('button', { name: 'Save', exact: true }).click())
  await setPasscode(page)
  await page.reload()
  await expect(heading(page)).toBeVisible()
  await expect(helpline(page)).toHaveCount(0)
  await press(page, ['Help'])
  await expect(helpline(page)).toBeVisible()
  await expect(page.getByText('Sam')).toHaveCount(0)
  expect(await givesAway(page)).toEqual([])
  await page.getByRole('button', { name: 'Close' }).click()
  await expect(helpline(page)).toHaveCount(0)

  await press(page, [...PASSCODE, 'Unlock'])
  await tab(page, 'SOS').click()
  await expect(page.getByRole('link', { name: 'Call Sam' })).toBeVisible()
})

test('a forgotten passcode can be reset, which deletes everything', async ({ page }) => {
  await openApp(page, '/more')
  await setPasscode(page)
  await page.reload()
  await expect(heading(page)).toBeVisible()
  await page.clock.install()
  await press(page, ['Help', 'Forgot passcode?', 'Continue'])
  expect(await givesAway(page)).toEqual([])
  await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled()
  await page.getByLabel(/To confirm/).fill('DELETE MY DATA')
  await press(page, ['Continue'])
  await expect(page.getByRole('button', { name: /^Wait/ })).toBeDisabled()
  await page.clock.runFor(31_000)
  await press(page, ['Delete everything'])
  await expect(heading(page)).toHaveCount(0)
})

test('the browser is never given a passcode to save or fill in', async ({ page }) => {
  await openApp(page, '/more')
  await moreTile(page, 'Passcode').click()
  const field = page.getByLabel(/^Passcode/)
  await expect(field).toHaveCSS('-webkit-text-security', 'disc')
  await expect(page.locator('input[type="password"]')).toHaveCount(0)
  await page.locator('.pc-dialog__actions').getByRole('button', { name: 'Cancel' }).click()
  await setPasscode(page)

  // Changing it, turning it off and turning on biometrics ask for it too.
  for (const option of [/^Change/, /^Disable/, /^Biometrics/]) {
    await page.goto('/')
    await expect(heading(page)).toBeVisible()
    await expect(page.locator('input, form')).toHaveCount(0)
    await press(page, [...PASSCODE, 'Unlock'])
    await tab(page, 'More').click()
    await moreTile(page, 'Passcode').click()
    await page.getByRole('button', { name: option }).click()
    await expect(page.locator('.pc-form input').first()).toHaveCSS('-webkit-text-security', 'disc')
    await expect(page.locator('input[type="password"]')).toHaveCount(0)
  }
})

for (const [width, height] of [[320, 480], [360, 640], [414, 896], [1280, 800]]) {
  test(`the keys are wider than tall and all on screen at ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await openApp(page, '/more')
    await setPasscode(page)
    await page.reload()
    for (const name of ['Help', 'Show passcode', 'Delete last digit', 'Clear', '7', '3', '0', 'Unlock']) {
      const button = page.getByRole('button', { name, exact: true })
      const key = await button.boundingBox()
      // The small symbols above the keys are square.
      if (await button.evaluate((el) => el.matches('.lock__key'))) expect(key.width).toBeGreaterThan(key.height)
      expect(key.height).toBeGreaterThanOrEqual(44)
      expect(key.x + key.width).toBeLessThanOrEqual(width)
      expect(key.y + key.height).toBeLessThanOrEqual(height)
    }
    await expect(page.getByRole('button', { name: 'Show passcode' })).toBeInViewport({ ratio: 1 })
  })
}

test('the keys are where a phone calculator has them', async ({ page }) => {
  await openApp(page, '/more')
  await setPasscode(page)
  await page.reload()
  const at = (name) => page.getByRole('button', { name, exact: true }).boundingBox()
  await expect(page.getByRole('button', { name: 'Unlock', exact: true })).toBeVisible()

  const rows = [['7', '8', '9'], ['4', '5', '6'], ['1', '2', '3']]
  let above = await at('Clear')
  for (const row of rows) {
    const [left, middle, right] = [await at(row[0]), await at(row[1]), await at(row[2])]
    expect(left.y).toBeGreaterThan(above.y)
    expect([middle.y, right.y]).toEqual([left.y, left.y])
    expect(middle.x).toBeGreaterThan(left.x)
    expect(right.x).toBeGreaterThan(middle.x)
    above = left
  }
  const [two, zero, equals] = [await at('2'), await at('0'), await at('Unlock')]
  expect(zero.x).toBe(two.x)
  expect(zero.y).toBeGreaterThan(two.y)
  expect([equals.y, equals.width, equals.height]).toEqual([zero.y, zero.width, zero.height])
  expect(equals.x).toBeGreaterThan((await at('3')).x)
})

test('the Ummi logo plays after the right passcode and never before, and a tap skips it', async ({ page }) => {
  await openApp(page, '/more')
  await setPasscode(page)
  await page.goto('/days-counter')
  const splash = page.locator('.unlock-splash')
  await press(page, ['1', '1', '1', '1', '1', '1', 'Unlock'])
  await expect(page.getByText('Incorrect passcode')).toBeVisible()
  await expect(page.locator('.ummi-logo')).toHaveCount(0)

  await press(page, [...PASSCODE, 'Unlock'])
  await expect(splash).toBeVisible()
  await expect(splash).toHaveCount(0) // on its own
  await expect(page).toHaveURL('/days-counter')
  await expect(page.getByRole('button', { name: '(0/10)' })).toBeVisible()

  await page.reload()
  await press(page, [...PASSCODE, 'Unlock'])
  const exit = page.getByRole('button', { name: 'Quick exit' })
  expect(await exit.evaluate((el) => {
    const { x, y, width, height } = el.getBoundingClientRect()
    return el.contains(document.elementFromPoint(x + width / 2, y + height / 2))
  })).toBe(true)
  await splash.click()
  await expect(splash).toHaveCount(0, { timeout: 300 }) // long before it would end
})

/** A phone with a fingerprint reader. `atSetup` is what it says about secure keys when the passkey is made. */
async function addFingerprintReader(page, { hasPrf = true, atSetup } = {}) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('WebAuthn.enable')
  const { authenticatorId } = await cdp.send('WebAuthn.addVirtualAuthenticator', {
    options: {
      protocol: 'ctap2',
      ctap2Version: 'ctap2_1',
      transport: 'internal',
      hasResidentKey: true,
      hasUserVerification: true,
      hasPrf,
      isUserVerified: true,
      automaticPresenceSimulation: true,
    },
  })
  if (atSetup) {
    await page.addInitScript((answer) => {
      const real = PublicKeyCredential.prototype.getClientExtensionResults
      PublicKeyCredential.prototype.getClientExtensionResults = function () {
        return this.response instanceof AuthenticatorAttestationResponse ? answer : real.call(this)
      }
    }, atSetup)
  }
  return {
    passkeys: async () => (await cdp.send('WebAuthn.getCredentials', { authenticatorId })).credentials,
    forget: () => cdp.send('WebAuthn.clearCredentials', { authenticatorId }),
    refuse: () => cdp.send('WebAuthn.setUserVerified', { authenticatorId, isUserVerified: false }),
  }
}

async function turnOnBiometrics(page) {
  await moreTile(page, 'Passcode').click()
  await page.getByRole('button', { name: /^Biometrics/ }).click()
  await page.getByLabel('Current passcode', { exact: true }).fill(PASSCODE)
  await page.getByRole('button', { name: 'Enable', exact: true }).click()
}

// Samsung Pass says nothing about secure keys when the passkey is made, then gives one when it is used.
for (const [phone, atSetup] of [['says so at setup', undefined], ['says nothing at setup', {}], ['says no at setup', { prf: { enabled: false } }]]) {
  test(`biometrics unlock the app on a phone that has secure keys and ${phone}`, async ({ page }) => {
    const reader = await addFingerprintReader(page, { atSetup })
    await openApp(page, '/more')
    await setPasscode(page)
    await turnOnBiometrics(page)
    await expect(page.getByText('Biometric unlock is enabled.')).toBeVisible()
    expect((await reader.passkeys()).map((key) => key.isResidentCredential)).toEqual([true])

    await page.reload()
    await expect(page.locator('.more__grid')).toBeVisible() // the lock screen asks for the fingerprint by itself
    await expect(heading(page)).toHaveCount(0)
  })
}

test('a phone without secure keys says so, and the passcode still works', async ({ page }) => {
  await addFingerprintReader(page, { hasPrf: false })
  await openApp(page, '/more')
  await setPasscode(page)
  await turnOnBiometrics(page)
  await expect(page.getByRole('alert')).toContainText('does not give Ummi the secure key')
  await page.reload()
  await press(page, [...PASSCODE, 'Unlock'])
  await expect(page.locator('.more__grid')).toBeVisible()
})

test('a fingerprint that is cancelled or not recognised is not called an unsupported phone', async ({ page }) => {
  const reader = await addFingerprintReader(page)
  await openApp(page, '/more')
  await setPasscode(page)
  await reader.refuse()
  await turnOnBiometrics(page)
  await expect(page.getByRole('alert')).toContainText('Please try again')
})

test('turning biometrics on again uses the passkey the phone has, or makes one if it was deleted', async ({ page }) => {
  const reader = await addFingerprintReader(page, { atSetup: {} })
  const enabled = page.getByText('Biometric unlock is enabled.')
  const close = () => page.locator('.pc-dialog__actions').getByRole('button', { name: 'Close' }).click()
  const turnOff = async () => {
    await moreTile(page, 'Passcode').click()
    await page.getByRole('button', { name: /^Disable biometrics/ }).click()
    await page.getByLabel('Current passcode', { exact: true }).fill(PASSCODE)
    await page.getByRole('button', { name: 'Disable', exact: true }).click()
    await expect(page.getByText('Biometric unlock is disabled.')).toBeVisible()
    await close()
  }
  await openApp(page, '/more')
  await setPasscode(page)
  await turnOnBiometrics(page)
  await expect(enabled).toBeVisible()
  await close()
  const [first] = await reader.passkeys()

  await turnOff()
  await turnOnBiometrics(page)
  await expect(enabled).toBeVisible()
  await close()
  expect((await reader.passkeys()).map((key) => key.credentialId)).toEqual([first.credentialId])

  await turnOff()
  await reader.forget()
  await turnOnBiometrics(page)
  await expect(page.getByRole('alert')).toContainText('Please try again')
  await page.getByRole('button', { name: 'Enable', exact: true }).click()
  await expect(enabled).toBeVisible()
  await page.reload()
  await expect(page.locator('.more__grid')).toBeVisible()
})
