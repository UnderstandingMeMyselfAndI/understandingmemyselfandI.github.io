import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"

/**
 * The content security policy: the only places the app may load code, pictures and data from.
 * It limits what injected code could do, such as sending someone's entries to another site.
 *
 * It only reports for now: browsers write what they would have blocked to the console and block nothing.
 * The browser tests fail on any such report. To switch blocking on, set HEADER to "Content-Security-Policy".
 *
 * A feature that needs another site must add it here.
 */
const HEADER = "Content-Security-Policy-Report-Only"

const UMAMI = "https://gateway.umami.is"
// "Check for updates" under More.
const VERSION = "https://ummi.now"
const NEWSLETTER = "https://d44b221a.sibforms.com"
const YOUTUBE_IMAGES = "https://i.ytimg.com"

const getPolicy = (scriptHashes) => ({
  "default-src": ["'self'"],
  "script-src": ["'self'", ...scriptHashes],
  // MUI and GSAP set styles while the app runs, so these cannot be listed in advance.
  "style-src": ["'self'", "'unsafe-inline'"],
  "img-src": ["'self'", "data:", YOUTUBE_IMAGES],
  // The service worker fetches the YouTube pictures too, and that counts as a connection.
  "connect-src": ["'self'", UMAMI, VERSION, NEWSLETTER, YOUTUBE_IMAGES],
  "frame-src": ["https://www.youtube-nocookie.com"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'self'"],
})

/** Allows each script written inside the page by its exact content, so any other one is refused. */
export function hashInlineScripts(html) {
  return [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(
    ([, code]) => `'sha256-${crypto.createHash("sha256").update(code).digest("base64")}'`,
  )
}

export function buildHeaders(html) {
  const policy = Object.entries(getPolicy(hashInlineScripts(html)))
    .map(([directive, sources]) => `${directive} ${sources.join(" ")}`)
    .join("; ")
  return `/*\n  ${HEADER}: ${policy}\n`
}

/** Writes dist/_headers, which Cloudflare reads, from the finished page. */
export const contentSecurityPolicy = () => ({
  name: "ummi-content-security-policy",
  apply: "build",
  writeBundle: {
    order: "post",
    sequential: true,
    handler({ dir }) {
      const page = path.join(dir, "index.html")
      if (fs.existsSync(page)) fs.writeFileSync(path.join(dir, "_headers"), buildHeaders(fs.readFileSync(page, "utf8")))
    },
  },
})
