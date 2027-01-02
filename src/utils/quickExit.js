// Quick exit: hides Ummi at once, then replaces it with Google.
//
// `replace` removes only the screen someone was on. The screens before it stay in the tab's history, so
// pressing Back would show Ummi again. LEFT_KEY tells the script at the top of index.html, which runs
// before anything is drawn, to go straight back to Google when that happens. Opening Ummi the normal way
// clears it. sessionStorage belongs to this tab and is gone when the tab closes.
export const LEFT_KEY = 'ummi.left'
export const EXIT_URL = 'https://www.google.com/'

function cover() {
  const el = document.createElement('div')
  el.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#fff'
  // An installed app can open Google in a window on top and stay behind it. A tap then starts Ummi again.
  el.addEventListener('click', () => window.location.replace('/'))
  document.body.append(el)
  document.title = 'Google'
}

export function leaveNow() {
  cover()
  try {
    sessionStorage.setItem(LEFT_KEY, '1')
  } catch {
    // Storage can be blocked. Leaving matters more.
  }
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
  window.location.replace(EXIT_URL)
}

// A browser may keep the whole page in memory and show it again on Back, without loading it.
window.addEventListener('pageshow', (event) => {
  if (!event.persisted) return
  try {
    if (sessionStorage.getItem(LEFT_KEY)) window.location.replace(EXIT_URL)
  } catch {
    // Storage is blocked, and the white cover is still in place.
  }
})
