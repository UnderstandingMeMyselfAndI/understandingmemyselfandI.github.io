import { readdirSync, readFileSync } from 'node:fs'
import http from 'node:http'
import { extname, join, relative, sep } from 'node:path'
import { test, expect, moreTile, openApp, tab } from './app.js'

test.use({ serviceWorkers: 'allow' })

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' }

/** The built app, by web address. Only these files can be asked for. */
function builtFiles() {
  const files = readdirSync('dist', { recursive: true, withFileTypes: true }).filter((file) => file.isFile())
  return new Map(
    files.map((file) => {
      const path = join(file.parentPath, file.name)
      return [`/${relative('dist', path).replaceAll(sep, '/')}`, path]
    }),
  )
}

/** Serves the built app at its own address, where `release()` makes a new version available. */
async function startServer() {
  let newVersion = ''
  const files = builtFiles()
  const server = http.createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost')
    const file = files.get(pathname) ?? files.get('/index.html')
    const body = readFileSync(file)
    response.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache' })
    response.end(pathname === '/sw.js' ? body + newVersion : body)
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

test('"Check for updates" says when there is none, and installs one when there is', async ({ page, context }) => {
  test.slow() // Downloads the whole app twice.
  const server = await startServer()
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
