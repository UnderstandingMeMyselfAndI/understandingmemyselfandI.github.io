import { useLayoutEffect } from "react"
import { strings } from "@data/config"

const ICON = "/icons/calculator.svg"

/**
 * While the app is locked, the browser tab and the address must not say what it is, or which screen was open.
 * The screen's own address and title come back when it is unlocked. index.html sets the title and icon
 * before this code has loaded.
 */
export default function useDisguise() {
  useLayoutEffect(() => {
    const address = window.location.href
    const icon = document.querySelector('link[rel="icon"]')

    const hide = () => {
      document.title = strings.lock.tabTitle
      if (window.location.pathname + window.location.search + window.location.hash !== "/") {
        window.history.replaceState(null, "", "/")
      }
    }

    hide()
    icon?.setAttribute("href", ICON)
    // Back and Forward can bring up the address of an earlier screen.
    window.addEventListener("popstate", hide)

    return () => {
      window.removeEventListener("popstate", hide)
      window.history.replaceState(null, "", address)
      document.title = strings.app.appName
      icon?.setAttribute("href", "/icons/UmmiIcon2.svg")
    }
  }, [])
}
