import PropTypes from 'prop-types'
import { RECOVERY_STRINGS, TRIGGERS } from '@data/dataRecovery'
import { PATTERNS_FROM, patternsIn } from '../recovery'

const TEXT = RECOVERY_STRINGS.urges
const LABELS = { ...TEXT.partsOfDay, ...Object.fromEntries(TRIGGERS.map(({ id, label }) => [id, label])) }

const Bars = ({ title, rows, of }) => (
  <>
    <h3>{title}</h3>
    <ul className='urges__bars'>
      {rows.map(({ id, count }) => (
        <li key={id}>
          <span>{LABELS[id]}</span>
          <span className='urges__bar' aria-hidden='true'>
            <span style={{ width: `${(count / of) * 100}%` }} />
          </span>
          <span>{count}</span>
        </li>
      ))}
    </ul>
  </>
)

/** Counts from the log, once there are enough to mean something. */
const UrgePatterns = ({ entries }) => {
  const missing = PATTERNS_FROM - entries.length
  const { triggers, times, rated, eased } = patternsIn(entries)
  return (
    <section className='recovery__card' aria-labelledby='urge-patterns'>
      <h2 id='urge-patterns'>{TEXT.patterns}</h2>
      {missing > 0 && <p>{TEXT.patternsSoon(missing)}</p>}
      {missing <= 0 && (
        <>
          {triggers.length > 0 && <Bars title={TEXT.common} rows={triggers} of={entries.length} />}
          <Bars title={TEXT.times} rows={times} of={entries.length} />
          {rated > 0 && <p>{TEXT.eased(eased, rated)}</p>}
        </>
      )}
    </section>
  )
}

Bars.propTypes = {
  title: PropTypes.string.isRequired,
  rows: PropTypes.arrayOf(PropTypes.object).isRequired,
  of: PropTypes.number.isRequired,
}

UrgePatterns.propTypes = { entries: PropTypes.arrayOf(PropTypes.object).isRequired }

export default UrgePatterns
