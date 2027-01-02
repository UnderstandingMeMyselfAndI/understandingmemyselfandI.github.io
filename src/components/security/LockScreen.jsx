import { useEffect, useRef, useState } from "react"
import PropTypes from "prop-types"
import BackspaceOutlinedIcon from "@mui/icons-material/BackspaceOutlined"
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
 *
 * There is no input or form here on purpose. Browsers offer to save what is typed into one and then fill it
 * in, so that anyone holding the phone would only have to press "=".
 */
const LockScreen = ({ ready }) => {
  const [passcode, setPasscode] = useState("")
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [panel, setPanel] = useState(null) // null, "help" or "reset"
  const [biometric] = useState(isBiometricEnabled)
  const biometricAttempted = useRef(false)
  const displayRef = useRef(null)

  useDisguise()

  const type = (change) => {
    setError("")
    setPasscode((current) => digitsOnly(change(current)))
  }
  const add = (value) => type((current) => current + value)
  const removeLast = () => type((current) => current.slice(0, -1))
  const clear = () => type(() => "")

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

  const submit = () => {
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

  useEffect(() => displayRef.current?.focus(), [])

  // For a real keyboard. A phone's own keyboard never opens.
  useEffect(() => {
    if (panel) return undefined
    const handleKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (/^\d$/.test(event.key)) add(event.key)
      else if (event.key === "Backspace") removeLast()
      else if (event.key === "Escape") clear()
      // On a button, Enter already presses that button.
      else if (event.key === "Enter" && !event.target.closest?.("button")) submit()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  })

  const digit = (value) => (
    <button key={value} type='button' className='lock__key' onClick={() => add(value)}>
      {value}
    </button>
  )

  // Only there to look right. They do nothing, so screen readers and the Tab key skip them.
  const blank = (symbol, extra = "") => (
    <div key={symbol} className={"lock__key" + extra} aria-hidden='true'>
      {symbol}
    </div>
  )
  const operator = (symbol) => blank(symbol, " lock__key--light")

  return (
    <main className='lock'>
      {/* A click must not move the focus to a key, or Enter would press that key again. */}
      <div className='lock__body' onMouseDown={(event) => event.preventDefault()}>
        <div className='lock__display'>
          <h1>{text.title}</h1>
          <div
            className='lock__digits'
            ref={displayRef}
            tabIndex={-1}
            role='status'
            aria-label={`${text.input}: ${passcode.length} ${text.entered}`}>
            {visible ? passcode : [...passcode].map((_, i) => <i key={i} />)}
          </div>
          <p className='lock__message' role='alert'>
            {error}
          </p>
        </div>

        <div className='lock__tools'>
          <button type='button' className='lock__tool' aria-label={text.help} onClick={() => setPanel("help")}>
            ?
          </button>
          <button
            type='button'
            className='lock__tool'
            aria-label={visible ? text.hide : text.show}
            onClick={() => setVisible(!visible)}>
            {visible ? <IconView /> : <IconViewOff />}
          </button>
          {biometric && (
            <button
              type='button'
              className='lock__tool'
              aria-label={text.biometric}
              disabled={busy}
              onClick={tryBiometric}>
              <IconFingerprint />
            </button>
          )}
          <button type='button' className='lock__tool lock__tool--back' aria-label={text.back} onClick={removeLast}>
            <BackspaceOutlinedIcon />
          </button>
        </div>

        {/* The same places as on a phone's calculator. 1 2 3 on the top row would be a phone's lock screen. */}
        <div className='lock__keys'>
          <button
            type='button'
            className='lock__key lock__key--light'
            aria-label={text.clear}
            onClick={clear}>
            C
          </button>
          {["( )", "%", "÷"].map(operator)}
          {["7", "8", "9"].map(digit)}
          {operator("×")}
          {["4", "5", "6"].map(digit)}
          {operator("−")}
          {["1", "2", "3"].map(digit)}
          {operator("+")}
          {blank("+/−")}
          {digit("0")}
          {blank(".")}
          <button
            type='button'
            className='lock__key lock__key--equals'
            aria-label={text.unlock}
            disabled={busy}
            onClick={submit}>
            =
          </button>
        </div>
      </div>

      {panel === "help" && (
        <Modal title={text.help} classes={["modal--roomy"]} showCancel cancelLabel={text.close} onCancel={() => setPanel(null)}>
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
