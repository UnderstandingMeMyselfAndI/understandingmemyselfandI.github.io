import { useState } from 'react'
import PropTypes from 'prop-types'
import { UNITS_STRINGS } from '@data/dataUnits'
import DaySign from './DaySign'
import { formatUnits, inWords, targetLabels } from './units'

const TEXT = UNITS_STRINGS.chart

/**
 * What someone logged, as bars, with the targets they set, as a line across each bar's column.
 * A ring marks 0 units. Hatching with a question mark is a day that was missed, so the two cannot be mistaken.
 * A hollow bar is a day with units but no target, which only the taper plan points out.
 * A week is hatched if any of its days were missed, because its total may be too low.
 */
const UnitsChart = ({ items, title, hint, onOpen }) => {
  const [pointed, setPointed] = useState(null)

  const highest = Math.max(1, ...items.map((item) => Math.max(item.units, item.target ?? 0)))
  const height = (value) => `${(value / highest) * 100}%`
  const shown = items.find((item) => item.iso === pointed)
  const describe = (item) =>
    [
      item.label,
      item.logged ? TEXT.actualIs(inWords(item.units)) : item.missed ? TEXT.missed : TEXT.notLogged,
      item.target !== null && TEXT.targetIs(inWords(item.target)),
      item.isUntargeted && TEXT.untargeted,
      item.note,
    ]
      .filter(Boolean)
      .join(', ')

  return (
    <div className='units__card'>
      <h2 className='units__chart-title'>{title}</h2>
      <p className='units__quiet units__readout'>{shown ? describe(shown) : hint}</p>
      <div className='units__plot'>
        <span className='units__scale'>{formatUnits(highest)}</span>
        <div
          className={'units__chart' + (items.length > 12 ? ' units__chart--dense' : '')}
          onPointerLeave={() => setPointed(null)}>
          {items.map((item) => (
            <button
              type='button'
              key={item.iso}
              className={item.missed || item.isPartial ? 'is-missing' : ''}
              aria-label={describe(item)}
              onPointerEnter={() => setPointed(item.iso)}
              onFocus={() => setPointed(item.iso)}
              onBlur={() => setPointed(null)}
              onClick={() => onOpen(item.iso)}>
              {item.units > 0 && (
                <span
                  className={'units__bar' + (item.isUntargeted ? ' units__bar--untargeted' : '')}
                  style={{ height: height(item.units) }}
                />
              )}
              {item.logged && item.units === 0 && <DaySign type='zero' />}
              {item.missed && <DaySign type='missed' />}
              {item.target !== null && <span className='units__mark' style={{ bottom: height(item.target) }} />}
            </button>
          ))}
          {targetLabels(items, highest).map(({ iso, text, width, offset, start, height }) => (
            <span
              className='units__mark-label'
              key={iso}
              aria-hidden='true'
              style={{
                left: `min(${start * 100}%, calc(100% - ${width}px))`,
                bottom: `calc((100% - var(--units-headroom)) * ${height} + ${offset}px)`,
              }}>
              {text}
            </span>
          ))}
        </div>
      </div>
      <div className='units__axis' aria-hidden='true'>
        <span>{items[0].axis}</span>
        {items.length > 1 && <span>{items.at(-1).axis}</span>}
      </div>
      <p className='units__legend'>
        <span>
          <i className='units__key' /> {TEXT.actual}
        </span>
        {items.some((item) => item.target !== null) && (
          <span>
            <i className='units__key units__key--mark' /> {TEXT.target}
          </span>
        )}
        {items.some((item) => item.isUntargeted) && (
          <span>
            <DaySign type='untargeted' /> {TEXT.untargeted}
          </span>
        )}
        {items.some((item) => item.logged && item.units === 0) && (
          <span>
            <DaySign type='zero' /> {TEXT.zero}
          </span>
        )}
        {items.some((item) => item.missed) && (
          <span>
            <DaySign type='missed' /> {TEXT.missed}
          </span>
        )}
        {items.some((item) => item.isPartial) && (
          <span>
            <i className='units__key units__key--missing' /> {TEXT.partial}
          </span>
        )}
      </p>
    </div>
  )
}

UnitsChart.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      iso: PropTypes.string.isRequired, // the day that opens, also its key
      label: PropTypes.string.isRequired,
      axis: PropTypes.string.isRequired,
      units: PropTypes.number.isRequired,
      logged: PropTypes.bool.isRequired,
      missed: PropTypes.bool.isRequired,
      isUntargeted: PropTypes.bool, // units, but no target to compare them with
      isPartial: PropTypes.bool, // a week with missed days
      target: PropTypes.number,
      note: PropTypes.string,
    }),
  ).isRequired,
  title: PropTypes.string.isRequired,
  hint: PropTypes.string.isRequired,
  onOpen: PropTypes.func.isRequired,
}

export default UnitsChart
