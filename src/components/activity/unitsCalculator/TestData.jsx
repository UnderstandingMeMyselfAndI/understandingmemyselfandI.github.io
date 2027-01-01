import PropTypes from 'prop-types'
import { UNITS_STRINGS } from '@data/dataUnits'
import { EMPTY_UNITS } from '@utils/unitsStorage'

const TEXT = UNITS_STRINGS.testData

/** Fills an empty log with made-up data, and clears it again. Shown only on previews. */
const TestData = ({ units, today, onChange }) => {
  const isEmpty = Object.keys(units.days).length === 0 && units.targets.length === 0
  if (!units.isTestData && !isEmpty) return null // never replaces a log that someone made

  // Accepting the warning is the person's own step, so test data neither skips nor undoes it.
  const load = async () => {
    const { testData } = await import('./testData')
    onChange(({ warningAgreedAt }) => ({ ...testData(today), warningAgreedAt }))
  }
  const clear = () => onChange(({ warningAgreedAt }) => ({ ...EMPTY_UNITS, isTestData: false, warningAgreedAt }))

  return (
    <div className='units__test-data'>
      <p>{units.isTestData ? TEXT.loaded : TEXT.offer}</p>
      <button type='button' className='units__button' onClick={units.isTestData ? clear : load}>
        {units.isTestData ? TEXT.clear : TEXT.load}
      </button>
    </div>
  )
}

TestData.propTypes = {
  units: PropTypes.object.isRequired,
  today: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
}

export default TestData
