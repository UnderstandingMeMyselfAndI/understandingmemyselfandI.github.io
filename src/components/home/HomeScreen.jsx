import { useCallback, useEffect, useLayoutEffect, useRef } from "react"
import useAppStore from "@store/useAppStore"
import usePrivateStore from "@store/usePrivateStore"
import Header from "@activity/header/Header"
import Tools from "@activity/tools/Tools"
import Welcome from "./Welcome"
import WelcomeBack from "./WelcomeBack"
import { EARLY_VISITS, TOOLS_ID } from "@data/screens"
import "./homeScreen.scss"

// The greeting is for opening the app, not for every return from another tab.
let greeted = false

const HomeScreen = () => {
  const toolsRef = useRef(null)
  const activity = useAppStore((s) => s.activity)
  const visits = useAppStore((s) => s.vc)
  const settingsReady = usePrivateStore((s) => s.hydrated)
  const toolsEnabled = usePrivateStore((s) => s.toolsEnabled)
  const opensOnMyTools = usePrivateStore((s) => s.myToolsHome && s.userToolIDs.length > 0)

  const isEarlyVisit = visits <= EARLY_VISITS

  const goToTools = useCallback((behavior = "smooth") => {
    toolsRef.current?.scrollIntoView({ behavior, block: "start" })
  }, [])

  useLayoutEffect(() => {
    if (settingsReady && (greeted || activity === TOOLS_ID)) goToTools("instant")
  }, [settingsReady, activity, goToTools])

  useEffect(() => {
    if (!settingsReady) return undefined
    const timer = setTimeout(() => (greeted = true), 0)
    return () => clearTimeout(timer)
  }, [settingsReady])

  // Wait for the saved layout, so the greeting does not flash up for people who turned it off.
  if (!settingsReady) return null

  const showGreeting = !toolsEnabled || !opensOnMyTools

  return (
    <div className='home'>
      {showGreeting && isEarlyVisit && (
        <>
          <Header />
          <Welcome onSeeTools={() => goToTools()} showToolsLink={toolsEnabled} />
        </>
      )}
      {showGreeting && !isEarlyVisit && <WelcomeBack onSeeTools={() => goToTools()} showToolsLink={toolsEnabled} />}
      {toolsEnabled && (
        <div className='home__screen home__tools' ref={toolsRef}>
          <Tools />
        </div>
      )}
    </div>
  )
}

export default HomeScreen
