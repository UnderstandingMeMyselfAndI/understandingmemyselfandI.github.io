// src/components/security/PasscodeField.jsx
// Numeric passcode input with an eye toggle. Shared by SecurityGate and
// PasscodeDialog. Owns its own visibility state.

import { useRef, useState } from 'react'
import IconView from '@icons/IconView'
import IconViewOff from '@icons/IconViewOff'
import './passcodeDialog.scss'
import { digitsOnly, MAX_PASSCODE_LENGTH as MAX_LENGTH } from '@utils/securityGate'

// Browsers and password managers offer to save what is typed into a password input. A saved passcode opens the
// app for anyone holding the phone, so where CSS can hide the digits this is a plain text input.
const canMask = CSS.supports('-webkit-text-security', 'disc')

export default function PasscodeField({ id, label, value, onChange, autoFocus = false, hint }) {
  const [visible, setVisible] = useState(false)
  const inputRef = useRef(null)

  const handleChange = (event) => onChange(digitsOnly(event.target.value))

  const toggle = () => {
    setVisible((v) => !v)
    requestAnimationFrame(() => {
      const el = inputRef.current
      if (!el) return
      const end = el.value.length
      el.focus()
      try {
        el.setSelectionRange(end, end)
      } catch {
        /* ignore */
      }
    })
  }

  return (
    <>
      <div className='pc-field__row'>
        <div className='pc-field__field-title'>
          <label className='pc-field__label' htmlFor={id}>
            {label}
            {hint && <span className='pc-field__hint'>{hint}</span>}
          </label>
          <button
            type='button'
            className={'pc-field__toggle' + (visible ? ' view' : '')}
            onClick={toggle}
            aria-label={visible ? `Hide ${label || 'passcode'}` : `Show ${label || 'passcode'}`}
            aria-pressed={visible}
            aria-controls={id}>
            {visible ? <IconView /> : <IconViewOff />}
          </button>
        </div>
        <input
          id={id}
          ref={inputRef}
          className={'pc-field__input' + (visible ? '' : ' pc-field__input--hidden')}
          type={canMask || visible ? 'text' : 'password'}
          inputMode='numeric'
          pattern='[0-9]*'
          autoComplete='off'
          data-1p-ignore=''
          data-bwignore=''
          data-lpignore='true'
          value={value}
          onChange={handleChange}
          maxLength={MAX_LENGTH}
          required
          autoFocus={autoFocus}
          spellCheck={false}
          autoCapitalize='off'
          autoCorrect='off'
        />
      </div>
    </>
  )
}
