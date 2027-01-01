import { useState } from 'react'
import PropTypes from 'prop-types'
import { RECOVERY_STRINGS, TRIGGERS } from '@data/dataRecovery'
import DeleteButton from '../DeleteButton'
import Scale from '../Scale'
import TextField from '../TextField'
import { localDateTime } from '../recovery'

const TEXT = RECOVERY_STRINGS.urges

const UrgeForm = ({ initial, onSave, onCancel, onDelete }) => {
  const [entry, setEntry] = useState(initial)
  const [showError, setShowError] = useState(false)
  const set = (field) => (value) => setEntry((current) => ({ ...current, [field]: value }))

  const toggle = (id) =>
    setEntry((current) => ({
      ...current,
      triggers: current.triggers.includes(id)
        ? current.triggers.filter((other) => other !== id)
        : [...current.triggers, id],
    }))

  const handleSubmit = (event) => {
    event.preventDefault()
    const isValid = entry.strength && entry.at && entry.at <= localDateTime()
    if (isValid) onSave(entry)
    else setShowError(true)
  }

  return (
    <form className='recovery__form' onSubmit={handleSubmit} noValidate>
      <h2>{onDelete ? TEXT.editTitle : TEXT.newTitle}</h2>
      <Scale label={TEXT.strength} value={entry.strength} onChange={set('strength')} />
      <div className='recovery__field'>
        <label htmlFor='urge-when'>{TEXT.when}</label>
        <input
          type='datetime-local'
          id='urge-when'
          value={entry.at}
          max={localDateTime()}
          onChange={(event) => set('at')(event.target.value)}
        />
      </div>
      <fieldset className='urges__triggers'>
        <legend>{TEXT.triggers}</legend>
        <p>{TEXT.triggersHint}</p>
        <div>
          {TRIGGERS.map(({ id, label }) => (
            <label key={id}>
              <input type='checkbox' checked={entry.triggers.includes(id)} onChange={() => toggle(id)} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <TextField label={TEXT.note} hint={TEXT.noteHint} value={entry.note} onChange={set('note')} />
      <TextField label={TEXT.did} value={entry.did} onChange={set('did')} rows={2} />
      <Scale label={TEXT.after} value={entry.after} onChange={set('after')} />
      <TextField label={TEXT.next} value={entry.next} onChange={set('next')} rows={2} />
      {showError && <p role='alert'>{TEXT.invalid}</p>}
      <button type='submit' className='recovery__button recovery__button--main'>
        {RECOVERY_STRINGS.save}
      </button>
      <div className='recovery__row'>
        <button type='button' className='recovery__button' onClick={onCancel}>
          {RECOVERY_STRINGS.cancel}
        </button>
        {onDelete && <DeleteButton title={TEXT.deleteTitle} onDelete={onDelete} />}
      </div>
    </form>
  )
}

UrgeForm.propTypes = {
  initial: PropTypes.object.isRequired,
  onSave: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  onDelete: PropTypes.func,
}

export default UrgeForm
