// src/components/security/PasscodeDialogController.jsx
// Renders <PasscodeDialog> whenever anything calls requestPasscodeDialog()
// on the app store. Mount once near the app root.

import { useEffect, useRef, useState } from 'react'
import useAppStore from '@store/useAppStore'
import PasscodeDialog from './PasscodeDialog'
import { markSecurityOffered } from '@utils/securityGate'

export default function PasscodeDialogController() {
  const [open, setOpen] = useState(false)
  const request = useAppStore((s) => s.passcodeDialogRequest)
  const isOffer = useAppStore((s) => s.isSecurityOffer)
  const lastRequestRef = useRef(request)

  useEffect(() => {
    if (request === lastRequestRef.current) return
    lastRequestRef.current = request
    setOpen(true)
  }, [request])

  // Opening it from More counts too: after that there is no need to offer it.
  useEffect(() => {
    if (open) markSecurityOffered()
  }, [open])

  if (!open) return null

  return <PasscodeDialog isOffer={isOffer} onClose={() => setOpen(false)} />
}
