// Offers to lock Ummi the first time someone gives personal information, if they have not locked it yet.
//
// Call offerSecurity() after personal information was saved or sent. It opens the Secure dialog once the
// person has stopped typing and tapping and no other dialog is open. It is shown once, until the data on
// this device is cleared.

import useAppStore from '@store/useAppStore'
import { hasPasscode, hasSecurityBeenOffered } from './securityGate'
import { isModalOpen } from './modalDepth'

const IDLE_MS = 1500
const ACTIONS = ['pointerdown', 'keydown', 'input']

let waiting = false
let timer = null

const wanted = () => !hasPasscode() && !hasSecurityBeenOffered()

const isTyping = () => Boolean(document.activeElement?.matches('input, textarea, select'))
const isBusy = () => isTyping() || isModalOpen() || useAppStore.getState().tourOpen

function restart() {
  clearTimeout(timer)
  timer = setTimeout(tryNow, IDLE_MS)
}

function stop() {
  clearTimeout(timer)
  ACTIONS.forEach((name) => window.removeEventListener(name, restart, true))
  waiting = false
}

function tryNow() {
  if (wanted() && isBusy()) return restart()
  stop()
  // The dialog notes that it was shown.
  if (wanted()) useAppStore.getState().requestSecurityOffer()
}

export function offerSecurity() {
  if (typeof window === 'undefined') return // unit tests
  if (waiting || !wanted()) return
  waiting = true
  ACTIONS.forEach((name) => window.addEventListener(name, restart, true))
  restart()
}
