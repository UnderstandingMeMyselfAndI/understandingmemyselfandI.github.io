import { useState } from 'react'
import PropTypes from 'prop-types'
import { RECOVERY_STRINGS } from '@data/dataRecovery'
import TextField from '../TextField'

const TEXT = RECOVERY_STRINGS.good

const GoodThingForm = ({ initial, isNew, onSave, onCancel }) => {
  const [item, setItem] = useState(initial)
  const [showError, setShowError] = useState(false)
  const set = (field) => (value) => setItem((current) => ({ ...current, [field]: value }))

  const handleSubmit = (event) => {
    event.preventDefault()
    const text = item.text.trim()
    if (text) onSave({ ...item, text })
    else setShowError(true)
  }

  return (
    <form className='recovery__form' onSubmit={handleSubmit}>
      <h2>{isNew ? TEXT.newTitle : TEXT.editTitle}</h2>
      <TextField
        label={TEXT.text}
        hint={TEXT.textHint}
        rows={2}
        maxLength={200}
        value={item.text}
        onChange={set('text')}
      />
      <div className='recovery__field'>
        <label htmlFor='good-on'>{TEXT.on}</label>
        <input type='date' id='good-on' value={item.on} onChange={(event) => set('on')(event.target.value)} />
      </div>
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

GoodThingForm.propTypes = {
  initial: PropTypes.object.isRequired,
  isNew: PropTypes.bool.isRequired,
  onSave: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
}

export default GoodThingForm
