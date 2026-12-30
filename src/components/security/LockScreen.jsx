import { useEffect, useRef, useState } from "react"
import PropTypes from "prop-types"
import { strings } from "@data/config"
import { URGENT_LINKS } from "@data/helpLinks"
import HelpLinks from "@components/sos/HelpLinks"
import IconFingerprint from "@icons/IconFingerprint"
import IconView from "@icons/IconView"
import IconViewOff from "@icons/IconViewOff"
import Modal from "@ui/modal/Modal"
import { digitsOnly, isBiometricEnabled, unlock, unlockWithBiometric } from "@utils/securityGate"
import ResetPasscode from "./ResetPasscode"
import useDisguise from "./useDisguise"
import "./lockScreen.scss"

const text = strings.lock

/**
 * The passcode screen, made to look like a calculator. Nothing on it, in the browser tab or in the address
 * may say what the app is or what is in it. That includes text that only a screen reader reads out.
 */
const LockScreen = ({ ready }) => {
  const [passcode, setPasscode] = useState("")
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [panel, setPanel] = useState(null) // null, "help" or "reset"
  const [biometric] = useState(isBiometricEnabled)
  const biometricAttempted = useRef(false)

  useDisguise()

  const type = (value) => {
    setError("")
    setPasscode(digitsOnly(value))
  }

  // On success the app replaces this screen.
  const attempt = async (open, failure) => {
    if (!ready || busy) return
    setError("")
    setBusy(true)
    try {
      if (!(await open())) setError(failure)
    } catch {
      setError(failure)
    } finally {
      setBusy(false)
    }
  }

  const submit = (event) => {
    event.preventDefault()
    if (!passcode) return
    setPasscode("")
    attempt(() => unlock(passcode), text.wrong)
  }

  const tryBiometric = () => attempt(unlockWithBiometric, text.biometricFailed)

  useEffect(() => {
    if (!ready || !biometric || biometricAttempted.current) return
    biometricAttempted.current = true
    unlockWithBiometric().catch(() => {}) // the key on the screen tries again
  }, [ready, biometric])

  const digit = (value, extra = "") => (
    <button key={value} type='button' className={"lock__key" + extra} onClick={() => type(passcode + value)}>
      {value}
    </button>
  )

  return (
    <main className='lock'>
      <form className='lock__body' onSubmit={submit}>
        <div className='lock__display'>
          <div className='lock__line'>
            <h1>{text.title}</h1>
            <button
              type='button'
              className='lock__view'
              aria-label={visible ? text.hide : text.show}
              onClick={() => setVisible(!visible)}>
              {visible ? <IconView /> : <IconViewOff />}
            </button>
          </div>
          {/* The keys below replace the phone's own keyboard. A real keyboard works too. */}
          <input
            type={visible ? "text" : "password"}
            inputMode='none'
            aria-label={text.input}
            autoComplete='off'
            autoFocus
            value={passcode}
            onChange={(event) => type(event.target.value)}
          />
          <p className='lock__message' role='alert'>
            {error}
          </p>
          <span className='lock__count' aria-live='polite'>
            {passcode && `${passcode.length} ${text.entered}`}
          </span>
        </div>

        {/* Keeps the cursor in the display, so typing on a real keyboard still works after a tap. */}
        <div className='lock__keys' onMouseDown={(event) => event.preventDefault()}>
          {["7", "8", "9"].map((value) => digit(value))}
          <button
            type='button'
            className='lock__key lock__key--light'
            aria-label={text.back}
            onClick={() => type(passcode.slice(0, -1))}>
            ⌫
          </button>
          {["4", "5", "6"].map((value) => digit(value))}
          <button
            type='button'
            className='lock__key lock__key--light'
            aria-label={text.clear}
            onClick={() => type("")}>
            C
          </button>
          {["1", "2", "3"].map((value) => digit(value))}
          <button type='submit' className='lock__key lock__key--equals' aria-label={text.unlock} disabled={busy}>
            =
          </button>
          <button
            type='button'
            className='lock__key lock__key--light'
            aria-label={text.help}
            onClick={() => setPanel("help")}>
            ?
          </button>
          {digit("0", biometric ? "" : " lock__key--wide")}
          {biometric && (
            <button
              type='button'
              className='lock__key lock__key--light'
              aria-label={text.biometric}
              disabled={busy}
              onClick={tryBiometric}>
              <IconFingerprint />
            </button>
          )}
        </div>
      </form>

      {panel === "help" && (
        <Modal title={text.help} classes={["lock__help"]} showCancel cancelLabel={text.close} onCancel={() => setPanel(null)}>
          <p className='sos__intro'>{strings.sos.intro}</p>
          <HelpLinks links={URGENT_LINKS} urgent />
          <button type='button' className='sos__btn' onClick={() => setPanel("reset")}>
            {text.forgot}
          </button>
        </Modal>
      )}
      {panel === "reset" && <ResetPasscode onClose={() => setPanel(null)} />}
    </main>
  )
}

LockScreen.propTypes = {
  /** False until the saved settings have loaded. Unlocking before that would skip loading the private ones. */
  ready: PropTypes.bool.isRequired,
}

export default LockScreen
