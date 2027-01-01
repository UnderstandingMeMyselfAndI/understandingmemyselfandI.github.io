import PropTypes from 'prop-types'
import { UNITS_STRINGS } from '@data/dataUnits'
import { inWords, unitsIn } from './units'

const TEXT = UNITS_STRINGS.day

/** Drinks with their units, and buttons to change how many. A count of 0 takes one off. */
const DrinkList = ({ drinks, onCount }) => (
  <ul className='units__drinks' aria-label={TEXT.drinks}>
    {drinks.map(({ id, label, type, volume, abv, count }) => (
      <li key={id}>
        <div className='units__drink'>
          <strong>
            {label}
            {TEXT.kinds[type]}
          </strong>
          <span className='units__quiet'>
            {volume} ml, {abv}%, {inWords(unitsIn({ volume, abv, count }))}
          </span>
        </div>
        <div className='units__count'>
          <button type='button' aria-label={TEXT.oneLess(label)} onClick={() => onCount(id, count - 1)}>
            -
          </button>
          <span>{count}</span>
          <button type='button' aria-label={TEXT.oneMore(label)} onClick={() => onCount(id, count + 1)}>
            +
          </button>
        </div>
      </li>
    ))}
  </ul>
)

DrinkList.propTypes = {
  drinks: PropTypes.arrayOf(PropTypes.object).isRequired,
  onCount: PropTypes.func.isRequired,
}

export default DrinkList
