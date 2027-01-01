'use client'
import { useCallback, useEffect, useState } from 'react'
import Routing from '@components/routing/Routing'
import { useThemeStore } from '@store/useThemeStore'
import useAppStore from '@store/useAppStore'
import applyTheme from '@components/theme/applyTheme'
import Backdrop from '@components/backdrop/Backdrop'

import SnackBars from '@ui/snackbars/SnackBars.jsx'
import PasscodeDialogController from './components/security/PasscodeDialogController'
import UsageConsent from '@components/usageConsent/UsageConsent'
import UmmiAgeGate from '@components/ageGate/UmmiAgeGate'
import AppLoading from '@ui/loading/AppLoading'
import Exit from '@ui/exit/Exit'
import Vcn from '@components/visits/Vcn.jsx'
import ActivityHost from './components/activity/ActivityHost'
import { prefetchAllActivities } from './components/activity/activityLoaders'
import SecurityGate from '@security/SecurityGate'
import LockScreen from '@security/LockScreen'
import UnlockSplash from '@security/UnlockSplash'
import useLocked from '@security/useLocked'
import { hasPasscode } from '@utils/securityGate'
import Toolbar from '@ui/toolbar/Toolbar'
import Tour from '@ui/tour/Tour'
import HomeScreen from '@components/home/HomeScreen'
import MoreScreen from '@components/home/MoreScreen'
import SosScreen from '@components/sos/SosScreen'
import { HOME_IDS, MORE_IDS, SOS_ID } from '@data/screens'
import './App.scss'
import './scss/themes.scss'
import './scss/scrollbars.scss'
import './scss/_fonts.scss'

window.__APP_LOADED = true

function App() {
  const activity = useAppStore((s) => s.activity)
  const tour = useAppStore((s) => s.tour)
  const quickExitEnabled = useAppStore((s) => s.quickExitEnabled)
  const ageVerified = useAppStore((s) => s.ageVerified)
  const usageConsent = useAppStore((s) => s.usageConsent)
  const hasHydrated = useAppStore((s) => s._hasHydrated)
  const locked = useLocked()
  const [wasLocked, setWasLocked] = useState(locked)
  const [showSplash, setShowSplash] = useState(false)
  const hideSplash = useCallback(() => setShowSplash(false), [])

  // Set while drawing, not in an effect, so the screen underneath never shows first. After resetting a
  // forgotten passcode there is no passcode, and no splash.
  if (locked !== wasLocked) {
    setWasLocked(locked)
    setShowSplash(!locked && hasPasscode())
  }

  const theme = useThemeStore((s) => s.theme)

  useEffect(() => applyTheme(theme), [theme])

  useEffect(() => {
    if (!hasHydrated) return undefined
    if (navigator.connection?.saveData === true) return undefined

    const effectiveType = navigator.connection?.effectiveType
    const delay = effectiveType === 'slow-2g' || effectiveType === '2g' ? 4000 : 0

    const schedule = window.requestIdleCallback
      ? (cb) => window.requestIdleCallback(cb, { timeout: 5000 })
      : (cb) => setTimeout(cb, 1500 + delay)
    const cancel = window.cancelIdleCallback ?? clearTimeout

    const handle = schedule(() => prefetchAllActivities())
    return () => cancel(handle)
  }, [hasHydrated])

  // First, and in place of everything else: the picture, logo, address and title all give Ummi away.
  if (locked) return <LockScreen ready={hasHydrated} />
  if (!hasHydrated) return <AppLoading />
  if (!ageVerified) return <UmmiAgeGate />

  return (
    <div>
      <div className='main'>
       
        <SecurityGate>
          {/* Security gated content*/}
          <Toolbar />
          <ActivityHost />
          {HOME_IDS.includes(activity) && <HomeScreen />}
          {MORE_IDS.includes(activity) && <MoreScreen />}
          {activity === SOS_ID && <SosScreen />}
          {tour !== null && <Tour key={tour} id={tour} />}

          <SnackBars />
          <PasscodeDialogController />
        </SecurityGate>
        {showSplash && <UnlockSplash onDone={hideSplash} />}
        {quickExitEnabled && <Exit />}
      </div>

      <Backdrop initialImageId={2} initialDelay={3000} interval={6000} parallaxStrength={0} className='backdrop' />
      <Routing />
      <Vcn />
      {usageConsent === null && <UsageConsent />}
    </div>
  )
}

export default App