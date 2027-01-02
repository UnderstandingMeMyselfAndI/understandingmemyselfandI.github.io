import PropTypes from 'prop-types'
import { RECOVERY_STRINGS } from '@data/dataRecovery'
import { formatSmallWinDate } from '@utils/formatSmallWinDate'
import DeleteButton from '../DeleteButton'

const TEXT = RECOVERY_STRINGS.future

/** One target: what it will be like, the steps to tick off, and what to do if something gets in the way. */
const TargetDetails = ({ target, onChange, onEdit, onBack, onDelete }) => {
  const { title, picture, by, steps, obstacle, response, reached } = target

  const tick = (stepID) =>
    onChange({ ...target, steps: steps.map((step) => (step.id === stepID ? { ...step, done: !step.done } : step)) })

  return (
    <article className='future'>
      <h2>{title}</h2>
      {by && <p>{TEXT.byDate(formatSmallWinDate(by))}</p>}
      {picture && (
        <section className='recovery__card'>
          <h3>{TEXT.there}</h3>
          <p className='recovery__written'>{picture}</p>
          <p className='recovery__quiet'>{TEXT.minute}</p>
        </section>
      )}
      {steps.length > 0 && (
        <fieldset className='future__steps'>
          <legend>{TEXT.steps}</legend>
          {steps.map(({ id, text, done }) => (
            <label key={id}>
              <input type='checkbox' checked={done} onChange={() => tick(id)} />
              <span>{text}</span>
            </label>
          ))}
        </fieldset>
      )}
      {(obstacle || response) && (
        <section className='recovery__card'>
          {obstacle && (
            <>
              <h3>{TEXT.ifThis}</h3>
              <p className='recovery__written'>{obstacle}</p>
            </>
          )}
          {response && (
            <>
              <h3>{TEXT.thenI}</h3>
              <p className='recovery__written'>{response}</p>
            </>
          )}
        </section>
      )}
      {reached && <p className='recovery__intro'>{TEXT.reachedText}</p>}
      <button
        type='button'
        className='recovery__button recovery__button--main'
        onClick={() => onChange({ ...target, reached: !reached })}>
        {reached ? TEXT.notReached : TEXT.markReached}
      </button>
      <div className='recovery__row'>
        <button type='button' className='recovery__button' onClick={onBack}>
          {RECOVERY_STRINGS.back}
        </button>
        <button type='button' className='recovery__button' onClick={onEdit}>
          {RECOVERY_STRINGS.edit}
        </button>
        <DeleteButton title={TEXT.deleteTitle} onDelete={onDelete} />
      </div>
    </article>
  )
}

TargetDetails.propTypes = {
  target: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
}

export default TargetDetails
