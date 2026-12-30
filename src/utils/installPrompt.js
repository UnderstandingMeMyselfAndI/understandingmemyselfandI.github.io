// The browser offers to install the app once, soon after loading. Keep the offer
// until the install section, which is on the More screen, is opened.
let installPrompt = null

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault()
  installPrompt = event
})

window.addEventListener("appinstalled", () => {
  installPrompt = null
})

export const getInstallPrompt = () => installPrompt
