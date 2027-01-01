import { useState } from 'react'
import PropTypes from 'prop-types'
import { UNITS_STRINGS } from '@data/dataUnits'
import { formatUnits, inWords, targetLabels } from './units'

const TEXT = UNITS_STRINGS.chart

/**
 * What someone logged, as bars, with the targets they set, as a line across each bar's column.
 * A day or week that was missed is hatched, so that it cannot be mistaken for one without alcohol.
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
              className={item.missed ? 'is-missing' : ''}
              aria-label={describe(item)}
              onPointerEnter={() => setPointed(item.iso)}
              onFocus={() => setPointed(item.iso)}
              onBlur={() => setPointed(null)}
              onClick={() => onOpen(item.iso)}>
              {item.logged && <span className='units__bar' style={{ height: height(item.units) }} />}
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
        {items.some((item) => item.missed) && (
          <span>
            <i className='units__key units__key--missing' /> {TEXT.missed}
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
      target: PropTypes.number,
      note: PropTypes.string,
    }),
  ).isRequired,
  title: PropTypes.string.isRequired,
  hint: PropTypes.string.isRequired,
  onOpen: PropTypes.func.isRequired,
}

export default UnitsChart
