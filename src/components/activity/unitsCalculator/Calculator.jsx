import PropTypes from 'prop-types'
import { UNITS_STRINGS } from '@data/dataUnits'
import AboutUnits from './AboutUnits'
import DrinkList from './DrinkList'
import { dayUnits, formatUnits } from './units'

const TEXT = UNITS_STRINGS.calculator

/** Adds up drinks without saving them. The tracker and the taper planner are never needed for it. */
const Calculator = ({ drinks, onCount, onAdd, onClear, onLog }) => {
  const total = formatUnits(dayUnits({ drinks }))
  return (
    <>
      <div className='units__card units__total'>
        <p className='units__total-value' aria-live='polite'>
          <strong>{total}</strong> {total === '1' ? 'unit' : 'units'}
        </p>
        {drinks.length === 0 && <p>{TEXT.empty}</p>}
      </div>
      <button type='button' id='units-add-drink' className='units__button units__button--main' onClick={onAdd}>
        {UNITS_STRINGS.day.add}
      </button>
      {drinks.length > 0 && (
        <>
          <DrinkList drinks={drinks} onCount={onCount} />
          <div className='units__form-row'>
            <button type='button' className='units__button' onClick={onClear}>
              {TEXT.clear}
            </button>
            {onLog && (
              <button type='button' className='units__button' aria-describedby='units-log-hint' onClick={onLog}>
                {TEXT.log}
              </button>
            )}
          </div>
          {onLog && (
            <p className='units__quiet' id='units-log-hint'>
              {TEXT.logHint}
            </p>
          )}
        </>
      )}
      <AboutUnits />
    </>
  )
}

Calculator.propTypes = {
  drinks: PropTypes.arrayOf(PropTypes.object).isRequired,
  onCount: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
  onClear: PropTypes.func.isRequired,
  onLog: PropTypes.func, // left out while the log cannot be opened
}

export default Calculator
