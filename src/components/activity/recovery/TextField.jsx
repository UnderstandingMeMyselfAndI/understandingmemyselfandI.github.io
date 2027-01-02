import { useId } from 'react'
import PropTypes from 'prop-types'

/** A labelled box to write in, with an optional hint. `rows` of 1 gives a single line. */
const TextField = ({ label, hint, value, onChange, rows = 3, maxLength = 2000 }) => {
  const id = useId()
  const Tag = rows > 1 ? 'textarea' : 'input'
  return (
    <div className='recovery__field'>
      <label htmlFor={id}>{label}</label>
      {hint && <p id={`${id}-hint`}>{hint}</p>}
      <Tag
        id={id}
        {...(rows > 1 ? { rows } : { type: 'text' })}
        aria-describedby={hint ? `${id}-hint` : undefined}
        autoComplete='off'
        maxLength={maxLength}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}

TextField.propTypes = {
  label: PropTypes.string.isRequired,
  hint: PropTypes.string,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  rows: PropTypes.number,
  maxLength: PropTypes.number,
}

export default TextField
