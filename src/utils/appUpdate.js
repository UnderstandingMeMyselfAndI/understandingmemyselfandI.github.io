/**
 * Looks for a newer version of the app, installs it and reopens the app. `onStatus` is told how it goes, with a
 * key of `strings.updates`.
 *
 * The app runs from the copy that the service worker saved, so the service worker is what has to be updated.
 * The browser compares it with the one on the server, and every release changes it.
 */
export async function installUpdate(onStatus) {
  if (!navigator.onLine) return onStatus('offline')
  onStatus('checking')
  try {
    const registration = await navigator.serviceWorker?.getRegistration()
    // With no saved copy, the app comes from the server each time.
    if (!registration) return window.location.reload()

    await registration.update()
    const worker = registration.installing ?? registration.waiting
    // With nothing active yet, this is the first copy still being saved, and it is the version that is open.
    if (!worker || !registration.active) return onStatus('latest')

    onStatus('installing')
    const followWorker = () => {
      if (worker.state === 'installed') worker.postMessage({ type: 'SKIP_WAITING' })
      if (worker.state === 'activated') window.location.reload()
      if (worker.state === 'redundant') onStatus('failed')
    }
    worker.addEventListener('statechange', followWorker)
    followWorker()
  } catch (error) {
    console.error('[update] failed:', error)
    onStatus('failed')
  }
}
