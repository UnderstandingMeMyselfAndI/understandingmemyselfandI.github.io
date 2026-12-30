import { useEffect, useState } from "react"
import PropTypes from "prop-types"
import { strings } from "@data/config"
import Modal from "@ui/modal/Modal"
import { resetPasscode } from "@utils/securityGate"

const text = strings.lock.reset
const COOLDOWN_SECONDS = 30
const WARN = 0
const TYPE = 1
const WAIT = 2

/** For a forgotten passcode. Deletes everything, after three steps. Shown while locked, so it names nothing. */
const ResetPasscode = ({ onClose }) => {
  const [step, setStep] = useState(WARN)
  const [typed, setTyped] = useState("")
  const [cooldown, setCooldown] = useState(COOLDOWN_SECONDS)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (step !== WAIT) return undefined
    const interval = setInterval(() => setCooldown((seconds) => Math.max(0, seconds - 1)), 1000)
    return () => clearInterval(interval)
  }, [step])

  // On success the app replaces the lock screen.
  const deleteAll = async () => {
    setBusy(true)
    setError("")
    try {
      await resetPasscode()
    } catch (err) {
      console.error("[reset] failed:", err)
      setError(text.failed)
      setBusy(false)
    }
  }

  const goTo = (next) => {
    setCooldown(COOLDOWN_SECONDS)
    setStep(next)
  }

  const blocked = busy || (step === TYPE && typed.trim() !== text.phrase) || (step === WAIT && cooldown > 0)
  const waiting = step === WAIT && cooldown > 0

  return (
    <Modal
      title={text.title}
      classes={["modal--roomy"]}
      showCancel
      confirmLabel={waiting ? `${text.wait} ${cooldown}s` : step === WAIT ? text.confirm : text.next}
      confirmDisabled={blocked}
      cancelLabel={step === WARN ? text.cancel : text.back}
      onConfirm={() => (step === WAIT ? deleteAll() : goTo(step + 1))}
      onCancel={() => (step === WARN ? onClose() : goTo(step - 1))}>
      {step === WARN && (
        <>
          <p>{text.warning}</p>
          <p>{text.remember}</p>
        </>
      )}
      {step === TYPE && (
        <label className='lock__confirm'>
          {text.type} <strong>{text.phrase}</strong>
          <input
            type='text'
            autoComplete='off'
            spellCheck={false}
            autoFocus
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
          />
        </label>
      )}
      {step === WAIT && <p>{text.last}</p>}
      {error && <p role='alert'>{error}</p>}
    </Modal>
  )
}

ResetPasscode.propTypes = { onClose: PropTypes.func.isRequired }

export default ResetPasscode
