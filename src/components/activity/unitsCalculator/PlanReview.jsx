import { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import { UNITS_STRINGS } from '@data/dataUnits'
import { perText, plainDate } from './units'

const TEXT = UNITS_STRINGS.plan

/** Every target with the day it starts. */
export const Schedule = ({ targets, current }) => (
  <ol className='units__schedule'>
    {targets.map((target) => (
      <li key={target.from} className={target === current ? 'is-current' : ''}>
        <span>
          {plainDate(target.from)}
          {target === current && <b className='units__now'>{TEXT.now}</b>}
        </span>
        <strong>{perText(target)}</strong>
      </li>
    ))}
  </ol>
)

/** Shows what a plan means, with the warning, before anything is saved. */
const PlanReview = ({ targets, current, confirmLabel, backLabel, onConfirm, onBack }) => {
  const title = useRef(null)
  useEffect(() => title.current.focus(), [])

  return (
    <section className='units__card units__review' aria-labelledby='units-review-title'>
      <h2 id='units-review-title' ref={title} tabIndex={-1}>
        {TEXT.reviewTitle}
      </h2>
      <p className='units__reminder'>{TEXT.reviewWarning}</p>
      {current && <p>{TEXT.untilThen(perText(current))}</p>}
      <Schedule targets={targets} />
      <p>{TEXT.reviewEnd}</p>
      <div className='units__form-row'>
        <button type='button' className='units__button units__button--main' onClick={onConfirm}>
          {confirmLabel}
        </button>
        <button type='button' className='units__button' onClick={onBack}>
          {backLabel}
        </button>
      </div>
    </section>
  )
}

const TARGET = PropTypes.shape({
  from: PropTypes.string.isRequired,
  units: PropTypes.number.isRequired,
  per: PropTypes.oneOf(['day', 'week']).isRequired,
})

Schedule.propTypes = { targets: PropTypes.arrayOf(TARGET).isRequired, current: TARGET }

PlanReview.propTypes = {
  targets: PropTypes.arrayOf(TARGET).isRequired,
  current: TARGET, // the target that goes on until the first of these
  confirmLabel: PropTypes.string.isRequired,
  backLabel: PropTypes.string.isRequired,
  onConfirm: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
}

export default PlanReview
