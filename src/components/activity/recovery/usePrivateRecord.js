import { useEffect, useRef, useState } from 'react'
import { flushRecovery } from '@utils/recoveryStorage'
import { onBeforeLock } from '@utils/sessionLock'
import { offerSecurity } from '@utils/securityOffer'

onBeforeLock(flushRecovery)

/** Loads one encrypted record and saves each change to it. */
export default function usePrivateRecord(record) {
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'error'
  const [saveFailed, setSaveFailed] = useState(false)
  const [data, setData] = useState(null)
  const latest = useRef(null)

  useEffect(() => {
    let cancelled = false
    record
      .load()
      .then((saved) => {
        if (cancelled) return
        latest.current = saved
        setData(saved)
        setStatus('ready')
      })
      .catch(() => !cancelled && setStatus('error'))
    return () => {
      cancelled = true
    }
  }, [record])

  /** `change` gets the newest data, so quick taps never undo each other. */
  const update = (change) => {
    latest.current = { ...latest.current, ...change(latest.current) }
    setData(latest.current)
    record
      .save(latest.current)
      .then(() => {
        setSaveFailed(false)
        offerSecurity()
      })
      .catch(() => setSaveFailed(true))
  }

  return { status, data, update, saveFailed }
}
