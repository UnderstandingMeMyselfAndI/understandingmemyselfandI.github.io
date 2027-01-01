import PropTypes from 'prop-types'
import { RECOVERY_STRINGS } from '@data/dataRecovery'
import { formatSmallWinDate } from '@utils/formatSmallWinDate'
import DeleteButton from '../DeleteButton'
import { localDateTime, sayWhen } from '../recovery'

const TEXT = RECOVERY_STRINGS.good

/** One plan. Once it is done, it asks how it felt. */
const GoodThingDetails = ({ item, onChange, onEdit, onAgain, onBack, onDelete }) => {
  const { text, on, done, felt } = item
  return (
    <>
      <h2 className='recovery__written'>{text}</h2>
      {done ? <p>{`${TEXT.done}: ${sayWhen(done)}`}</p> : on && <p>{formatSmallWinDate(on)}</p>}
      {done ? (
        <>
          <fieldset className='recovery__thirds'>
            <legend>{TEXT.feltTitle}</legend>
            {Object.entries(TEXT.felt).map(([id, label]) => (
              <label key={id}>
                <input type='radio' name='good-felt' checked={felt === id} onChange={() => onChange({ ...item, felt: id })} />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
          <p className='recovery__quiet'>{TEXT.feltNote}</p>
          <button type='button' className='recovery__button recovery__button--main' onClick={onAgain}>
            {TEXT.again}
          </button>
        </>
      ) : (
        <button
          type='button'
          className='recovery__button recovery__button--main'
          onClick={() => onChange({ ...item, done: localDateTime() })}>
          {TEXT.did}
        </button>
      )}
      <div className='recovery__row'>
        <button type='button' className='recovery__button' onClick={onBack}>
          {RECOVERY_STRINGS.back}
        </button>
        {!done && (
          <button type='button' className='recovery__button' onClick={onEdit}>
            {RECOVERY_STRINGS.edit}
          </button>
        )}
        <DeleteButton title={TEXT.deleteTitle} onDelete={onDelete} />
      </div>
    </>
  )
}

GoodThingDetails.propTypes = {
  item: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onAgain: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
}

export default GoodThingDetails
