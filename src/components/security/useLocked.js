import { useSyncExternalStore } from "react"
import { cryptoAvailable } from "@utils/crypto"
import { hasPasscode, isUnlocked, subscribeLockState } from "@utils/securityGate"

const isLocked = () => cryptoAvailable() && hasPasscode() && !isUnlocked()

/** True while a passcode is set and has not been entered. */
export default function useLocked() {
  return useSyncExternalStore(subscribeLockState, isLocked)
}
