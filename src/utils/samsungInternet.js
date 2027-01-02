// Samsung Internet builds the installed app itself, in a way that makes Android's Play Protect warn
// that it is unsafe. Ummi can't change that, and installing from Chrome avoids it.
// https://github.com/SamsungInternet/support/issues/123
export const isSamsungInternet = () => /SamsungBrowser\//.test(navigator.userAgent)

/** Android opens this address in Chrome. Without Chrome, the browser goes to the address itself. */
export const chromeLink = (address) => {
  const { protocol, host, pathname } = new URL(address)
  return (
    `intent://${host}${pathname}#Intent;scheme=${protocol.slice(0, -1)};package=com.android.chrome;` +
    `S.browser_fallback_url=${encodeURIComponent(address)};end`
  )
}
