import { useId } from 'react'
import PropTypes from 'prop-types'
import { RECOVERY_STRINGS } from '@data/dataRecovery'

const TEN = Array.from({ length: 10 }, (_, i) => i + 1)

/** How strong an urge is, from 1 to 10. */
const Scale = ({ label, value, onChange }) => {
  const name = useId()
  return (
    <fieldset className='recovery__scale'>
      <legend>{label}</legend>
      <div>
        {TEN.map((n) => (
          <label key={n}>
            <input type='radio' name={name} value={n} checked={value === n} onChange={() => onChange(n)} />
            <span>{n}</span>
          </label>
        ))}
      </div>
      <p className='recovery__ends' aria-hidden='true'>
        <span>{RECOVERY_STRINGS.mild}</span>
        <span>{RECOVERY_STRINGS.strong}</span>
      </p>
    </fieldset>
  )
}

Scale.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.number,
  onChange: PropTypes.func.isRequired,
}

export default Scale
