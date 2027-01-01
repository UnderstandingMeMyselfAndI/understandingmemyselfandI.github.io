import { test, expect, andSave, openApp } from './app.js'
import tools from '../src/data/tools.js'

const { nodes } = tools.tools
const items = (page) => page.locator('.carousel-item')
const lettersOf = (text) => text.replace(/[\s.]/g, '').toLowerCase()

test('every tool opens and shows its content', async ({ page }) => {
  test.slow()
  await openApp(page, '/tools')
  await expect(items(page)).toHaveCount(nodes.length)

  for (const [index, tool] of nodes.entries()) {
    await test.step(tool.title, async () => {
      await items(page).nth(index).click()
      const title = page.locator('.acronym-explained__title-cont')
      await expect.poll(async () => lettersOf(await title.innerText())).toBe(lettersOf(tool.title))
      await expect(page.locator('.acronym-explained__explanation')).not.toBeEmpty()
      await expect(page.locator('.acronym-explained__word-wrap')).toHaveCount(
        tool.toolFieldGroup.isAcronym ? tool.toolFieldGroup.letters.length : 0,
      )
      await expect(page.locator('.acronym-explained__more')).toHaveCount(tool.toolFieldGroup.more ? 1 : 0)
      await page.locator('.acronym-explained .close-btn').click()
      await expect(title).toBeHidden()
    })
  }
})

test('a link straight to a tool opens it', async ({ page }) => {
  await openApp(page, '/tools/h-a-l-t-')
  await expect(page.locator('.acronym-explained__word').first()).toHaveText('Hungry')
})

test('a tool has steps to try now under its letters', async ({ page }) => {
  await openApp(page, '/tools/l-f-t-')
  const more = page.locator('.acronym-explained__more')
  for (const heading of ['Try it now', 'When to use it', 'Why it helps', 'Good to know']) {
    await expect(more.getByText(heading, { exact: true })).toBeVisible()
  }
  await expect(more.locator('ol li')).toHaveCount(5)
  const bottomOfLetters = await page.locator('.acronym-explained__word-wrap').last().evaluate((el) => el.getBoundingClientRect().bottom)
  expect((await more.boundingBox()).y).toBeGreaterThanOrEqual(bottomOfLetters)
})

test('saved tools can be shown alone, and opened first next time', async ({ page }) => {
  await openApp(page, '/tools/h-a-l-t-')
  await page.getByRole('button', { name: 'Toggle toolbox' }).click()
  await expect(page.getByText('Added to your toolbox')).toBeVisible()
  await page.locator('.acronym-explained .close-btn').click()

  await page.getByRole('button', { name: 'My tools (1)' }).click()
  await expect(items(page)).toHaveCount(1)
  await andSave(page, () => page.getByRole('checkbox', { name: 'Show My Tools when opening Ummi' }).check())

  await page.goto('/')
  await expect(items(page)).toHaveCount(1)
  await expect(page.getByRole('heading', { name: 'Welcome to Ummi' })).toHaveCount(0)

  await page.getByRole('button', { name: 'All tools' }).click()
  await expect(items(page)).toHaveCount(nodes.length)
})

test('a saved tool can be removed again', async ({ page }) => {
  await openApp(page, '/tools/h-a-l-t-')
  const toggle = page.getByRole('button', { name: 'Toggle toolbox' })
  await toggle.click()
  await expect(toggle).toHaveText('Remove')
  await toggle.click()
  await expect(toggle).toHaveText('Add')
  await page.locator('.acronym-explained .close-btn').click()
  await expect(page.getByRole('button', { name: /My tools/ })).toHaveCount(0)
})

test('the title stays in place while a tool scrolls', async ({ page }) => {
  await openApp(page, '/tools/s-t-o-p-p-')
  // On a phone, the browser's address bar leaves the page shorter than 100vh.
  await page.addStyleTag({ content: '.main { height: calc(100vh - 80px) !important }' })
  const header = page.locator('.acronym-explained__header')
  const content = page.locator('#AccContent')
  const top = (await header.boundingBox()).y
  const expectStill = async () => expect((await header.boundingBox()).y).toBe(top)

  // Scrolling on past the end must not carry the title with it.
  await content.evaluate((el) => {
    el.scrollTop = el.scrollHeight
    document.querySelector('.main').scrollTop = 1000
  })
  expect(await content.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
  await expectStill()

  await page.getByRole('button', { name: 'Info' }).click()
  await expect.poll(() => content.evaluate((el) => el.scrollTop)).toBe(0)
  await expectStill()

  await page.getByRole('button', { name: 'Videos' }).click()
  await expect.poll(() => content.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
  await expect(page.locator('#videos')).toBeInViewport()
  await expectStill()
})

test('long titles stay clear of quick exit', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await openApp(page, '/tools/play-the-tape-forward')
  const title = page.locator('.acronym-explained__title-full')
  await expect(title).toBeVisible()
  const exitButton = await page.getByRole('button', { name: /quick exit|leave/i }).first().boundingBox()
  for (const tool of nodes.filter(({ toolFieldGroup }) => !toolFieldGroup.isAcronym)) {
    await page.goto('/tools/' + tool.title.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-'))
    const right = await title.evaluate((el) => {
      const range = document.createRange()
      range.selectNodeContents(el)
      return range.getBoundingClientRect().right
    })
    expect(right, tool.title).toBeLessThanOrEqual(exitButton.x)
  }
})
