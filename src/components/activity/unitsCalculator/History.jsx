import { useState } from 'react'
import PropTypes from 'prop-types'
import { UNITS_STRINGS } from '@data/dataUnits'
import { formatSmallWinDate } from '@utils/formatSmallWinDate'
import { formatUnits, inWords, recentDays, summary } from './units'

const TEXT = UNITS_STRINGS.history
const RANGES = [7, 30]

const shortDate = (iso) => formatSmallWinDate(iso, new Date(), true)
const describe = (day) => (day.logged ? inWords(day.units) : TEXT.notLogged)

const History = ({ units, today, onDay }) => {
  const [length, setLength] = useState(RANGES[0])
  const [pointed, setPointed] = useState(null)

  const recent = recentDays(units, today, length)
  const { logged, alcoholFree, average } = summary(recent)
  const highest = Math.max(1, ...recent.map((day) => Math.max(day.units, day.target ?? 0)))
  const height = (value) => `${(value / highest) * 100}%`
  const hasTarget = recent.some((day) => day.target !== null)
  const shown = recent.find((day) => day.iso === pointed)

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
          <dd>{logged}</dd>
        </div>
        <div className='units__card'>
          <dt>{TEXT.alcoholFree}</dt>
          <dd>{alcoholFree}</dd>
        </div>
      </dl>

      <div className='units__card'>
        <h2 className='units__chart-title'>{TEXT.chart}</h2>
        <p className='units__quiet units__readout'>
          {shown ? `${shortDate(shown.iso)}: ${describe(shown)}` : logged ? TEXT.hint : TEXT.empty}
        </p>
        <div className='units__plot'>
          <span className='units__scale'>{formatUnits(highest)}</span>
          <div className={'units__chart' + (length > 7 ? ' units__chart--dense' : '')} onPointerLeave={() => setPointed(null)}>
            {recent.map((day) => (
              <button
                type='button'
                key={day.iso}
                aria-label={`${shortDate(day.iso)}: ${describe(day)}`}
                onPointerEnter={() => setPointed(day.iso)}
                onFocus={() => setPointed(day.iso)}
                onBlur={() => setPointed(null)}
                onClick={() => onDay(day.iso)}>
                {day.units > 0 && <span className='units__bar' style={{ height: height(day.units) }} />}
                {day.target !== null && <span className='units__mark' style={{ bottom: height(day.target) }} />}
              </button>
            ))}
          </div>
        </div>
        <div className='units__axis' aria-hidden='true'>
          <span>{shortDate(recent[0].iso)}</span>
          <span>{shortDate(today)}</span>
        </div>
        {hasTarget && (
          <p className='units__legend'>
            <span className='units__key units__key--bar' /> {TEXT.legendUnits}
            <span className='units__key units__key--mark' /> {TEXT.legendTarget}
          </p>
        )}
      </div>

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
                    <strong>{describe(day)}</strong>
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
