import { useState } from 'react'
import PropTypes from 'prop-types'
import { RECOVERY_STRINGS } from '@data/dataRecovery'
import { formatSmallWinDate } from '@utils/formatSmallWinDate'
import DeleteButton from '../DeleteButton'
import TextField from '../TextField'

const TEXT = RECOVERY_STRINGS.three
const BLANK = { what: '', why: '' }

const DayForm = ({ initial, onSave, onCancel, onDelete }) => {
  const [things, setThings] = useState(() => [0, 1, 2].map((i) => initial.things[i] ?? BLANK))
  const [showError, setShowError] = useState(false)
  const set = (i, field) => (value) =>
    setThings((current) => current.map((thing, at) => (at === i ? { ...thing, [field]: value } : thing)))

  const handleSubmit = (event) => {
    event.preventDefault()
    const written = things.filter(({ what }) => what.trim())
    if (written.length) onSave({ ...initial, things: written })
    else setShowError(true)
  }

  return (
    <form className='recovery__form' onSubmit={handleSubmit}>
      <h2>{TEXT.formTitle(formatSmallWinDate(initial.on))}</h2>
      <p>{TEXT.fewer}</p>
      {things.map(({ what, why }, i) => (
        <fieldset key={i} className='recovery__card' aria-label={TEXT.thing(i + 1)}>
          <TextField label={TEXT.thing(i + 1)} rows={2} maxLength={300} value={what} onChange={set(i, 'what')} />
          {what.trim() && (
            <TextField label={TEXT.why} hint={TEXT.whyHint} rows={2} maxLength={500} value={why} onChange={set(i, 'why')} />
          )}
        </fieldset>
      ))}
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

DayForm.propTypes = {
  initial: PropTypes.object.isRequired,
  onSave: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  onDelete: PropTypes.func,
}

export default DayForm
