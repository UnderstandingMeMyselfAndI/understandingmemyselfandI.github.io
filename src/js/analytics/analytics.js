// Counts which screens are opened, with Umami. Nothing is sent until someone agrees (UsageConsent.jsx).
//
// This sends to Umami directly instead of loading its script, so no outside code runs in the page that
// holds people's encrypted entries. Only the address of a screen or the name of an action is sent. Never
// add anything a person typed, chose or saved.
// https://docs.umami.is/docs/api/sending-stats

const ENDPOINT = 'https://gateway.umami.is/api/send'
// Not a secret: every visitor's browser sends it. The browser tests replace it with a made-up one.
const WEBSITE_ID = import.meta.env.VITE_UMAMI_WEBSITE_ID || '46bf5e02-dae6-4a2c-b5c2-bcba163ec219'
// Cloudflare previews are counted too, so that Umami can be tried before a release. Umami lists them under
// their own hostname. Local copies are not counted.
const isCounted = (hostname) =>
  hostname === 'app.ummi.now' || /^([a-z0-9-]+-)?ummi-app\.[a-z0-9-]+\.workers\.dev$/.test(hostname)

let allowed = false
let source = null
let screenPath = null
let lastSent = null
let referrer = null

// Only which site someone came from, not the page they were on.
function readReferrer() {
  try {
    const { origin, hostname } = new URL(document.referrer)
    return hostname === window.location.hostname ? '' : origin
  } catch {
    return ''
  }
}

function send(details) {
  const { hostname } = window.location
  if (!allowed || !isCounted(hostname)) return
  referrer ??= readReferrer()
  const payload = {
    website: WEBSITE_ID,
    hostname,
    screen: `${window.screen.width}x${window.screen.height}`,
    language: navigator.language,
    referrer,
    ...details,
  }
  fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'event', payload }),
    keepalive: true,
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
  }).catch(() => {}) // Offline or blocked. The app must not notice.
}

function sendScreen() {
  if (!allowed) return
  if (source) {
    send({ url: `/s/${source}` })
    source = null
  }
  if (screenPath && screenPath !== lastSent) {
    lastSent = screenPath
    send({ url: screenPath })
  }
}

/** Agreeing also counts the screen that is open and the short link that opened the app. */
export function setUsageAllowed(value) {
  allowed = value === true
  sendScreen()
}

export function trackScreen(path) {
  screenPath = path
  sendScreen()
}

export function trackSource(value) {
  source = value
}

/** Something done on a screen, such as 'quiz_start'. */
export function trackEvent(name) {
  send({ url: screenPath ?? '/', name })
}

/** Removes what the earlier Google Analytics left on this device. */
export function removeGoogleCookies() {
  for (const cookie of document.cookie.split('; ')) {
    const name = cookie.split('=')[0]
    if (!/^_ga(_|$)/.test(name)) continue
    for (const domain of ['', '; domain=.ummi.now']) document.cookie = `${name}=; max-age=0; path=/${domain}`
  }
}
