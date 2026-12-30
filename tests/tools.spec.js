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
      await page.locator('.acronym-explained .close-btn').click()
      await expect(title).toBeHidden()
    })
  }
})

test('a link straight to a tool opens it', async ({ page }) => {
  await openApp(page, '/tools/h-a-l-t-')
  await expect(page.locator('.acronym-explained__word').first()).toHaveText('Hungry')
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
