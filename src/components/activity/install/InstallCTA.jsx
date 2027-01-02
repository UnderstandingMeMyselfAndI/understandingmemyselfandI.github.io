import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import Logo from "@ui/logo/Logo"
import useAppStore from "@store/useAppStore"
import { strings } from "@data/config"
import { runsInstalled } from "@utils/displayMode"
import { isSamsungInternet } from "@utils/samsungInternet"
import { clearInstallPrompt, getInstallPrompt } from "@utils/installPrompt"
import InstallFromChrome from "./InstallFromChrome"
import "./installCTA.scss"

const { cta, installed: installedText } = strings.activity.find(({ url }) => url === "install")

// Safari on a Mac, and every browser on iPhone and iPad. Apps installed from these get their own storage.
const startsEmpty = /Apple/.test(navigator.vendor)

// The dialog says it is ready within about a second. After this long, say it can't install.
const WAIT_MS = 2500

// The dialog's text follows the device's light or dark setting, not Ummi's theme. Its Apple version would
// take the theme's background, which can leave dark text on a dark page, so match the device instead.
const dialogTint = () => ({
  "--tint-color": window.matchMedia("(prefers-color-scheme: dark)").matches ? "#1e1e1e" : "#ffffff",
})

/**
 * Explains what installing does, then opens the dialog from pwa-install, which shows the browser's own
 * prompt or the steps for browsers without one. The dialog only exists while this section is open, so it
 * can never appear by itself or over the lock screen.
 */
const InstallHere = () => {
  const setIsInstalled = useAppStore((s) => s.setIsInstalled)
  const dialogRef = useRef(null)
  const buttonRef = useRef(null)
  const [loaded, setLoaded] = useState(false)
  const [status, setStatus] = useState(() => (runsInstalled() ? "installed" : "checking"))

  useEffect(() => {
    let active = true
    const giveUp = () => active && setStatus((now) => (now === "checking" ? "unavailable" : now))
    const timer = setTimeout(giveUp, WAIT_MS)
    import("@khmyznikov/pwa-install").then(() => active && setLoaded(true)).catch(giveUp)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [])

  // The phone version has no close button, only a handle to drag down.
  useEffect(() => {
    const close = (event) => {
      const dialog = dialogRef.current
      if (!dialog || dialog.isDialogHidden) return
      if (event.type === "keydown" ? event.key !== "Escape" : event.target === dialog) return
      dialog.hideDialog()
      if (event.type === "keydown") buttonRef.current?.focus()
    }
    window.addEventListener("keydown", close)
    window.addEventListener("pointerdown", close)
    return () => {
      window.removeEventListener("keydown", close)
      window.removeEventListener("pointerdown", close)
    }
  }, [])

  if (status === "installed") {
    return (
      <div className='install' role='status'>
        <h2>{installedText.title}</h2>
        <p>{installedText.text}</p>
      </div>
    )
  }

  return (
    <div className='install'>
      <p>{cta.text}</p>
      <div className='install__privacy'>
        <h2>{cta.privacyTitle}</h2>
        <p>{cta.privacy}</p>
        {startsEmpty && <p>{cta.appleData}</p>}
      </div>

      {status === "unavailable" ? (
        <p role='status'>{cta.unavailable}</p>
      ) : (
        <button
          type='button'
          className='install__button'
          ref={buttonRef}
          disabled={status !== "available"}
          onClick={() => dialogRef.current.showDialog()}>
          <Logo classes='small' showText={false} />
          {cta.button}
        </button>
      )}

      {/* Outside this section, which sits below the tab bar and would hide the dialog's buttons. */}
      {loaded &&
        createPortal(
          <pwa-install
            ref={dialogRef}
            manifest-url='/manifest.webmanifest'
            icon='/icons/pwa-192x192.png'
            description={cta.about}
            install-description={cta.dialog}
            styles={dialogTint()}
            manual-apple
            manual-chrome
            disable-screenshots
            externalPromptEvent={getInstallPrompt()}
            onpwa-install-available-event={() => setStatus("available")}
            onpwa-install-backend-event={clearInstallPrompt}
            onpwa-install-fail-event={({ target, detail }) => {
              // With a fallback, the same button works on the next tap.
              if (detail.fallbackAvailable) return
              target.hideDialog()
              setStatus("unavailable")
            }}
            onpwa-install-success-event={() => {
              setStatus("installed")
              setIsInstalled(true)
            }}
          />,
          document.body,
      )}
    </div>
  )
}

const InstallCTA = () => (isSamsungInternet() && !runsInstalled() ? <InstallFromChrome /> : <InstallHere />)

export default InstallCTA
