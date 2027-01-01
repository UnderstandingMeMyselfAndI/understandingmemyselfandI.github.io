// Cloudflare previews of a branch or a commit, such as 5935a42d-ummi-app.name.workers.dev, and this computer.
// Not ummi-app.name.workers.dev, which has no prefix because it is the live app.
const PREVIEW = /^([a-z0-9-]+-ummi-app\.[a-z0-9-]+\.workers\.dev|localhost|127\.0\.0\.1)$/

/** Whether made-up test data may be offered here. Never on the live app. */
export const hasTestData = (hostname = window.location.hostname) => PREVIEW.test(hostname)
