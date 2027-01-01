import { useState } from 'react'
import PropTypes from 'prop-types'
import { RECOVERY_STRINGS } from '@data/dataRecovery'
import TextField from '../TextField'
import { PLAN_FIELDS, hasPlan } from './fields'

const TEXT = RECOVERY_STRINGS.slip

const PlanForm = ({ initial, onSave, onCancel }) => {
  const [fields, setFields] = useState(() => Object.fromEntries(PLAN_FIELDS.map((name) => [name, initial[name]])))
  const [showError, setShowError] = useState(false)

  const handleSubmit = (event) => {
    event.preventDefault()
    // Emptying a saved plan is allowed. Saving nothing for the first time is a slip of the finger.
    if (hasPlan(fields) || hasPlan(initial)) onSave(fields)
    else setShowError(true)
  }

  return (
    <form className='recovery__form' onSubmit={handleSubmit}>
      <h2>{TEXT.formTitle}</h2>
      {PLAN_FIELDS.map((name) => (
        <TextField
          key={name}
          {...TEXT.fields[name]}
          value={fields[name]}
          onChange={(value) => setFields((current) => ({ ...current, [name]: value }))}
        />
      ))}
      {showError && <p role='alert'>{TEXT.invalid}</p>}
      <button type='submit' className='recovery__button recovery__button--main'>
        {RECOVERY_STRINGS.save}
      </button>
      <button type='button' className='recovery__button' onClick={onCancel}>
        {RECOVERY_STRINGS.cancel}
      </button>
    </form>
  )
}

PlanForm.propTypes = {
  initial: PropTypes.object.isRequired,
  onSave: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
}

export default PlanForm
