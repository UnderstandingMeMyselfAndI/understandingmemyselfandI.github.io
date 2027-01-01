// Personal data that is, or once was, stored unencrypted. This is the one list
// used by "Clear Your Data" and by the forgotten-passcode reset, through
// clearAllSettings(). Add any new personal key here.

import { delMany } from 'idb-keyval'
import { forgetSecurityOffer, isDryRun } from './securityGate'

// Where older versions kept the Days Counter, in localStorage.
export const OLD_DAYS_COUNTER_KEY = 'daysCounterDates'

// Where older versions kept all settings and the Wheel of Life, in idb-keyval.
export const LEGACY_KEY = 'ummi'
export const LEGACY_RENAMED_KEY = 'ummi-migrated'

const LOCAL_STORAGE_KEYS = [OLD_DAYS_COUNTER_KEY, 'ummi-quiz']
const LOCAL_STORAGE_PREFIXES = ['favourite-', 'fav-']

export function isPersonalKey(key) {
  return LOCAL_STORAGE_KEYS.includes(key) || LOCAL_STORAGE_PREFIXES.some((prefix) => key.startsWith(prefix))
}

export async function clearPlaintextData() {
  forgetSecurityOffer()
  if (isDryRun()) return
  await delMany([LEGACY_KEY, LEGACY_RENAMED_KEY])

  // The quiz keeps its history in memory and would write it back.
  try {
    const { default: useQuizStore } = await import('@activity/quiz/useQuizStore')
    useQuizStore.setState(useQuizStore.getInitialState(), true)
  } catch {
    /* the quiz could not be loaded, so nothing is in memory */
  }

  try {
    const keys = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i))
    keys.filter(isPersonalKey).forEach((key) => localStorage.removeItem(key))
  } catch {
    /* localStorage is blocked, so there is nothing in it */
  }
}
