import PropTypes from 'prop-types'

/**
 * Tells a day logged as 0 units (a ring), a day with nothing logged (a question mark) and a day with units but
 * no target (a hollow bar) apart, by shape and not only by colour. The words beside it, or the label of its button, say the same.
 */
const DaySign = ({ type }) => (
  <i className={`units__sign units__sign--${type}`} aria-hidden='true'>
    {type === 'missed' && '?'}
  </i>
)

DaySign.propTypes = { type: PropTypes.oneOf(['zero', 'missed', 'untargeted']).isRequired }

export default DaySign
