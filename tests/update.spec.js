import { Buffer } from 'node:buffer'
import http from 'node:http'
import { test, expect, moreTile, openApp, tab } from './app.js'

test.use({ serviceWorkers: 'allow' })

/** Serves the built app at its own address, where `release()` makes a new version available. */
async function startServer(baseURL) {
  let newVersion = ''
  const server = http.createServer(async (request, response) => {
    const page = await fetch(baseURL + request.url)
    const body = Buffer.from(await page.arrayBuffer())
    response.writeHead(page.status, { 'Content-Type': page.headers.get('content-type') ?? '', 'Cache-Control': 'no-cache' })
    response.end(request.url === '/sw.js' ? body + newVersion : body)
  })
  await new Promise((resolve) => server.listen(0, 'localhost', resolve))
  return {
    url: `http://localhost:${server.address().port}`,
    release: () => (newVersion = '\n// A new version'),
    close: () => new Promise((resolve) => server.close(resolve).closeAllConnections()),
  }
}

async function openAbout(page) {
  await tab(page, 'More').click()
  await moreTile(page, 'About Ummi').click()
}

test('"Check for updates" says when there is none, and installs one when there is', async ({ page, context, baseURL }) => {
  test.slow() // Downloads the whole app twice.
  const server = await startServer(baseURL)
  await context.route(`${server.url}/**`, (route) => route.continue())
  await page.goto(server.url)
  await page.waitForFunction(async () => (await navigator.serviceWorker.ready).active.state === 'activated')
  await openApp(page, server.url)
  await openAbout(page)
  const update = page.locator('.update-cta')
  await expect(update).toContainText('Check for updates.')

  await update.getByRole('button').click()
  await expect(update).toContainText('You have the latest version.')

  await context.setOffline(true)
  await update.getByRole('button').click()
  await expect(update).toContainText('You are offline.')
  await context.setOffline(false)

  server.release()
  await page.evaluate(() => (window.oldPage = true))
  await update.getByRole('button').click()
  await expect(update).toContainText('Installing the latest version.')
  await page.waitForFunction(() => !window.oldPage && navigator.serviceWorker.controller)
  await openAbout(page)
  await update.getByRole('button').click()
  await expect(update).toContainText('You have the latest version.')
  await server.close()
})
