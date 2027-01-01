import PropTypes from 'prop-types'
import IconArrowChevronLeft from '@icons/IconArrowChevronLeft'
import IconArrowChevronRight from '@icons/IconArrowChevronRight'
import AboutUnits from './AboutUnits'
import DrinkList from './DrinkList'
import { UNITS_STRINGS } from '@data/dataUnits'
import { formatSmallWinDate } from '@utils/formatSmallWinDate'
import { addDays, dayUnits, formatUnits, inWords, isLogged, plainDate, progressOn, withCount } from './units'

const { day: TEXT, target: TARGET } = UNITS_STRINGS

/** How this day, or its week, compares with the target the person set. Facts only, no praise or blame. */
const TargetProgress = ({ progress }) => {
  const { target, from, to, units, isAbove } = progress
  const isWeek = target.per === 'week'
  const share = target.units > 0 ? Math.min(units / target.units, 1) : Number(units > 0)
  return (
    <div className='units__target'>
      <p>
        {isWeek
          ? TARGET.week(inWords(target.units), plainDate(from), plainDate(to))
          : TARGET.day(inWords(target.units))}
      </p>
      <div className='units__meter' aria-hidden='true'>
        <span style={{ width: `${share * 100}%` }} />
      </div>
      {isWeek && <p>{TARGET.weekTotal(inWords(units))}</p>}
      <p className='units__quiet'>{isAbove ? TARGET.above : TARGET.within}</p>
    </div>
  )
}

const DayLog = ({ units, day, today, onDay, onChange, onAdd }) => {
  const entry = units.days[day]
  const total = formatUnits(dayUnits(entry))
  const progress = progressOn(units, day)

  return (
    <>
      <div className='units__day-nav'>
        <button type='button' aria-label={TEXT.previous} onClick={() => onDay(addDays(day, -1))}>
          <IconArrowChevronLeft />
        </button>
        <h2 aria-live='polite'>{formatSmallWinDate(day)}</h2>
        <button type='button' aria-label={TEXT.next} disabled={day >= today} onClick={() => onDay(addDays(day, 1))}>
          <IconArrowChevronRight />
        </button>
      </div>

      <div className='units__card units__total'>
        <p className='units__total-value' aria-live='polite'>
          <strong>{total}</strong> {total === '1' ? 'unit' : 'units'}
        </p>
        {progress && isLogged(entry) && <TargetProgress progress={progress} />}
        {progress && !isLogged(entry) && (
          <p>
            {progress.target.per === 'week'
              ? TARGET.week(
                  inWords(progress.target.units),
                  plainDate(progress.from),
                  plainDate(progress.to),
                )
              : TARGET.day(inWords(progress.target.units))}
          </p>
        )}
      </div>

      <button type='button' id='units-add-drink' className='units__button units__button--main' onClick={onAdd}>
        {TEXT.add}
      </button>

      {entry?.drinks.length > 0 ? (
        <DrinkList drinks={entry.drinks} onCount={(id, count) => onChange((current) => withCount(current, id, count))} />
      ) : (
        <div className='units__nothing'>
          <p>{entry?.none ? TEXT.none : TEXT.nothing}</p>
          <button
            type='button'
            className='units__button'
            onClick={() => onChange(() => ({ drinks: [], none: !entry?.none }))}>
            {entry?.none ? TEXT.undoNone : TEXT.markNone}
          </button>
        </div>
      )}

      <AboutUnits />
    </>
  )
}

TargetProgress.propTypes = { progress: PropTypes.object.isRequired }

DayLog.propTypes = {
  units: PropTypes.object.isRequired,
  day: PropTypes.string.isRequired,
  today: PropTypes.string.isRequired,
  onDay: PropTypes.func.isRequired,
  onChange: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
}

export default DayLog
