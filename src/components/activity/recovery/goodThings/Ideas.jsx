import { useState } from 'react'
import PropTypes from 'prop-types'
import { IDEAS, RECOVERY_STRINGS } from '@data/dataRecovery'

const TEXT = RECOVERY_STRINGS.good

const Ideas = ({ onChoose, onBack }) => {
  const [length, setLength] = useState('short')
  return (
    <>
      <fieldset className='recovery__thirds'>
        <legend>{TEXT.ideasTitle}</legend>
        {Object.entries(TEXT.lengths).map(([id, label]) => (
          <label key={id}>
            <input type='radio' name='good-length' checked={length === id} onChange={() => setLength(id)} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <p>{TEXT.ideasHint}</p>
      <ul className='recovery__list'>
        {IDEAS[length].map((idea) => (
          <li key={idea}>
            <button type='button' className='recovery__item' onClick={() => onChoose(idea)}>
              {idea}
            </button>
          </li>
        ))}
      </ul>
      <button type='button' className='recovery__button' onClick={onBack}>
        {RECOVERY_STRINGS.back}
      </button>
    </>
  )
}

Ideas.propTypes = { onChoose: PropTypes.func.isRequired, onBack: PropTypes.func.isRequired }

export default Ideas
