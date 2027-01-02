import { test, expect, andSave, moreTile, openApp, openLive } from './app.js'

const scale = (page, name) => page.getByRole('group', { name })
const rate = (page, name, n) => scale(page, name).getByRole('radio', { name: String(n), exact: true }).check()
const press = (page, name) => page.getByRole('button', { name, exact: true }).click()
const save = (page) => andSave(page, () => press(page, 'Save'))

test('a ride runs for its whole length, and can be added to the urge log', async ({ page }) => {
  await page.clock.install()
  await openApp(page, '/more')
  await moreTile(page, 'Ride the Wave').click()
  await rate(page, 'How strong is the urge now?', 8)
  await page.getByRole('radio', { name: '3 minutes' }).check()
  await press(page, 'Start')
  await expect(page.getByRole('timer')).toContainText('3:00')
  await page.clock.runFor(60_000)
  await expect(page.getByRole('timer')).toContainText('2:00')
  // The phone slept: no timers ran, but the time still passed.
  await page.clock.fastForward(130_000)
  await rate(page, 'How strong is it now?', 3)
  await expect(page.getByText('It went from 8 to 3. You rode it out.')).toBeVisible()

  await press(page, 'Add to my urge log')
  await expect(page).toHaveURL('/urge-log')
  await expect(scale(page, 'How strong was it?').getByRole('radio', { name: '8', exact: true })).toBeChecked()
  await expect(page.getByLabel('What did you do?')).toHaveValue('Rode the wave for 3 minutes')
  await press(page, 'Save')
  await expect(page.getByText('Strength 8, then 3')).toBeVisible()
})

test('an urge that has not eased leads to support, without blame', async ({ page }) => {
  await openApp(page, '/ride-the-wave')
  await rate(page, 'How strong is the urge now?', 6)
  await press(page, 'Start')
  await press(page, 'Finish now')
  await rate(page, 'How strong is it now?', 6)
  await expect(page.getByText('It doesn’t mean you did it wrong')).toBeVisible()
  await press(page, 'Get support')
  await expect(page).toHaveURL('/sos')
})

test('urges are kept, changed, counted and deleted', async ({ page }) => {
  await openApp(page, '/urge-log')
  await press(page, 'Log an urge')
  await press(page, 'Save')
  await expect(page.getByRole('alert')).toContainText('Choose how strong it was')
  await press(page, 'Cancel')
  for (const [strength, after] of [[8, 4], [6, 6], [5, 2]]) {
    await press(page, 'Log an urge')
    await rate(page, 'How strong was it?', strength)
    await rate(page, 'How strong was it afterwards? (optional)', after)
    await page.getByLabel('Lonely').check()
    await save(page)
  }
  await page.reload()
  await expect(page.locator('.urges__bars').first()).toHaveText('Lonely3')
  await expect(page.getByText('weaker afterwards in 2 of the 3')).toBeVisible()

  await page.getByRole('button', { name: /Strength 6/ }).click()
  await page.getByLabel('What was going on?').fill('Payday')
  await save(page)
  await page.getByRole('button', { name: /Payday/ }).click()
  await press(page, 'Delete')
  await andSave(page, () => page.locator('.dialog .confirm').click())
  await expect(page.locator('.recovery__item')).toHaveCount(2)
  await expect(page.getByText('Log 1 more')).toBeVisible()
})

test('the slip plan shows the plan with urgent help, then looks back', async ({ page }) => {
  await openApp(page, '/slip-plan')
  const facts = page.getByRole('region', { name: 'Good to know' })
  await expect(facts).toBeVisible()
  await expect(page.getByRole('link', { name: /Emergency numbers/ })).toBeVisible()
  await press(page, 'After a slip, or close to one')
  await expect(page.getByText('No plan has been written yet.')).toBeVisible()
  await expect(page.getByRole('link', { name: /Emergency numbers/ })).toBeVisible()
  await press(page, 'Back')
  await press(page, 'Write a plan')
  await page.getByLabel('Who to reach').fill('Sam, next door')
  await save(page)
  await page.reload()

  await press(page, 'After a slip, or close to one')
  await expect(page.getByText('Sam, next door')).toBeVisible()
  await expect(facts).toBeVisible()
  await expect(page.getByRole('link', { name: /Emergency numbers/ })).toBeVisible()
  await press(page, 'Next')
  await page.getByLabel('What led up to it').fill('A bad week')
  await save(page)
  await page.reload()
  await expect(page.getByText('A bad week')).toBeVisible()
})

test('a target is set, worked through and reached', async ({ page }) => {
  await openApp(page, '/future-me')
  await press(page, 'Set a target')
  await press(page, 'Save')
  await expect(page.getByRole('alert')).toHaveText('Say what your target is.')
  await page.getByLabel('What’s your target?').fill('Swim every week')
  await page.getByLabel('Step 1').fill('Find my trunks')
  await page.getByLabel('Step 3').fill('Go on Sunday')
  await page.getByLabel('If this gets in the way…').fill('I feel tired')
  await save(page)
  await andSave(page, () => page.getByLabel('Find my trunks').check())
  await page.reload()
  await expect(page.getByText('1 of 2 steps done')).toBeVisible()
  await page.getByRole('button', { name: /Swim every week/ }).click()
  await expect(page.getByText('I feel tired')).toBeVisible()
  await andSave(page, () => press(page, 'I’ve reached it'))
  await page.reload()
  await expect(page.getByRole('button', { name: /Swim every week/ })).toContainText('Reached')
})

test('an idea is planned, done, and remembered as one that helped', async ({ page }) => {
  await openApp(page, '/good-things-to-do')
  await press(page, 'Give me ideas')
  await page.getByRole('radio', { name: '30 minutes' }).check()
  await press(page, 'Read a few pages')
  await expect(page.getByLabel('What will you do?')).toHaveValue('Read a few pages')
  await save(page)
  await page.reload()
  await page.getByRole('button', { name: /Read a few pages/ }).click()
  await andSave(page, () => press(page, 'I did it'))
  await andSave(page, () => page.getByRole('radio', { name: 'Better' }).check())
  await page.reload()
  await expect(page.locator('.recovery__card')).toContainText('Read a few pages')
  await page.getByRole('button', { name: /Felt better/ }).click()
  await press(page, 'Plan it again')
  await save(page)
  await expect(page.locator('.recovery__item')).toHaveCount(2)
})

test('one good thing is enough, and today can be changed', async ({ page }) => {
  await openApp(page, '/three-good-things')
  await press(page, 'Write today’s')
  await press(page, 'Save')
  await expect(page.getByRole('alert')).toContainText('at least one')
  await page.getByRole('textbox', { name: 'Good thing 2' }).fill('Saw a heron')
  await save(page)
  await page.reload()
  await press(page, 'Change today’s')
  await expect(page.getByRole('textbox', { name: 'Good thing 1' })).toHaveValue('Saw a heron')
  await page.getByRole('textbox', { name: 'Good thing 2' }).fill('Soup')
  await save(page)
  await expect(page.locator('.recovery__item')).toHaveCount(1)
  await expect(page.locator('.recovery__item')).toContainText('TodaySaw a heronSoup')
})

test('a puzzle is played by dragging, tapping and asking for help, then logged', async ({ page }) => {
  await page.clock.install()
  await openApp(page, '/puzzle-break')
  await rate(page, 'How strong is the urge now? (optional)', 7)
  await press(page, 'Start')
  const board = page.getByRole('group', { name: 'Board' })
  const tray = page.getByRole('group', { name: 'Shapes to fit' }).getByRole('button')
  const placed = board.getByRole('button', { name: /^Take/ })
  await expect(tray).toHaveCount(5)

  // Dragged on, then off again.
  const middle = async (locator) => {
    const { x, y, width, height } = await locator.boundingBox()
    return [x + width / 2, y + height / 2]
  }
  const drag = async (from, to) => {
    await page.mouse.move(...from)
    await page.mouse.down()
    await page.mouse.move(...to, { steps: 5 })
    await page.mouse.up()
  }
  await drag(await middle(tray.first()), await middle(board))
  await expect(placed).toHaveCount(1)
  await expect(tray).toHaveCount(4)
  await drag(await middle(placed), await middle(page.locator('.puzzle__tray')))
  await expect(placed).toHaveCount(0)

  // Tapped on.
  await tray.first().click()
  if ((await page.locator('[aria-pressed=true]').count()) === 0) await tray.first().click()
  await board.getByRole('button', { name: 'Row 3, space 3, empty' }).click()
  await expect(placed).toHaveCount(1)
  await press(page, 'Clear')
  await expect(placed).toHaveCount(0)

  for (let i = 0; i < 5; i++) await press(page, 'Place one')
  await expect(page.getByText('It all fits.')).toBeVisible()
  await press(page, 'Another one')
  await expect(tray).toHaveCount(5)
  await page.clock.fastForward(180_000)
  await expect(page.getByText('That’s three minutes.')).toBeVisible()
  await press(page, 'I’m finished')
  await rate(page, 'How strong is it now?', 3)
  await press(page, 'Add to my urge log')
  await expect(page.getByLabel('What did you do?')).toHaveValue('Did a puzzle for 3 minutes')
})

test('a puzzle can be played with a keyboard', async ({ page }) => {
  await openApp(page, '/puzzle-break')
  await page.getByRole('radio', { name: 'Medium' }).check()
  await press(page, 'Start')
  const shape = page.getByRole('button', { name: /^Shape 1/ })
  await shape.press('Enter')
  const before = await shape.innerHTML()
  await shape.press('Enter')
  expect(await shape.innerHTML()).not.toBe(before)
  await page.getByRole('button', { name: 'Row 3, space 3, empty' }).press('Enter')
  await page.getByRole('button', { name: 'Take shape 1 off the board' }).press('Enter')
  await expect(shape).toBeVisible()
})

test('the content starts and ends in line with the title on a phone', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'The content is centred on wide screens')
  await openApp(page, '/more')
  const check = async (content, name) => {
    const title = await page.locator('.activity.open h1').boundingBox()
    const { x, width } = await page.locator(content).first().boundingBox()
    expect(x, name).toBeCloseTo(title.x, 0)
    expect(page.viewportSize().width - x - width, name).toBeCloseTo(title.x, 0)
  }
  const button = '.recovery button.recovery__button'
  for (const [path, open] of [
    ['/ride-the-wave', 'Start'],
    ['/urge-log', 'Log an urge'],
    ['/slip-plan', 'Write a plan'],
    ['/future-me', 'Set a target'],
    ['/good-things-to-do', 'Plan something good'],
    ['/good-things-to-do', 'Give me ideas'],
    ['/three-good-things', 'Write today’s'],
    ['/puzzle-break', 'Start'],
  ]) {
    await page.goto(path)
    await check('.recovery__button--main', path)
    await press(page, open)
    await check(open === 'Give me ideas' ? '.recovery__item' : `${button}:not(.recovery__row *, .recovery__card *)`, open)
  }
  await page.goto('/units-calculator')
  await check('.units [role=tablist]', 'Units')
})

test('nothing written in these tools is sent to Umami', async ({ page, baseURL }) => {
  const sent = await openLive(page, baseURL, '/urge-log')
  await page.getByRole('button', { name: 'Yes, I agree' }).click()
  await press(page, 'Log an urge')
  await rate(page, 'How strong was it?', 9)
  await page.getByLabel('What was going on?').fill('SECRET')
  await press(page, 'Save')
  await expect(page.getByText('SECRET')).toBeVisible()
  await expect.poll(() => sent.length).toBeGreaterThan(0)
  const details = ['website', 'hostname', 'screen', 'language', 'referrer', 'url'] // never what was written or chosen
  for (const payload of sent) expect(Object.keys(payload)).toEqual(details)
  expect(sent.map(({ url }) => url)).toEqual(['/urge-log'])
})
