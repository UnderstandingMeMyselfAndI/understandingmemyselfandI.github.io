import { useState } from 'react'
import PropTypes from 'prop-types'
import { UNITS_STRINGS } from '@data/dataUnits'
import UnitsChart from './UnitsChart'
import { dayItems, formatUnits, inWords, recentDays, shortDate, summary } from './units'

const TEXT = UNITS_STRINGS.history
const RANGES = [7, 30]

const History = ({ units, today, onDay }) => {
  const [length, setLength] = useState(RANGES[0])

  const recent = recentDays(units, today, length)
  const { logged, missed, alcoholFree, average } = summary(recent)

  return (
    <>
      <h2 className='units__list-title'>{TEXT.title}</h2>
      <div className='units__ranges' role='group' aria-label={TEXT.range}>
        {RANGES.map((days) => (
          <button
            type='button'
            key={days}
            aria-pressed={days === length}
            className={'units__tab' + (days === length ? ' is-active' : '')}
            onClick={() => setLength(days)}>
            {TEXT.days(days)}
          </button>
        ))}
      </div>

      <dl className='units__stats'>
        <div className='units__card'>
          <dt>{TEXT.average}</dt>
          <dd>{average === null ? '-' : formatUnits(average)}</dd>
        </div>
        <div className='units__card'>
          <dt>{TEXT.logged}</dt>
          <dd>
            {logged}
            <small>{TEXT.missed(missed)}</small>
          </dd>
        </div>
        <div className='units__card'>
          <dt>{TEXT.alcoholFree}</dt>
          <dd>{alcoholFree}</dd>
        </div>
      </dl>

      <UnitsChart
        items={dayItems(recent)}
        title={TEXT.chart}
        hint={logged ? TEXT.hint : TEXT.empty}
        onOpen={onDay}
      />

      {logged > 0 && (
        <>
          <h2 className='units__list-title'>{TEXT.list}</h2>
          <ul className='units__list'>
            {[...recent]
              .reverse()
              .filter((day) => day.logged)
              .map((day) => (
                <li key={day.iso}>
                  <button type='button' onClick={() => onDay(day.iso)}>
                    <span>{shortDate(day.iso)}</span>
                    <strong>{inWords(day.units)}</strong>
                  </button>
                </li>
              ))}
          </ul>
        </>
      )}
    </>
  )
}

History.propTypes = {
  units: PropTypes.object.isRequired,
  today: PropTypes.string.isRequired,
  onDay: PropTypes.func.isRequired,
}

export default History
