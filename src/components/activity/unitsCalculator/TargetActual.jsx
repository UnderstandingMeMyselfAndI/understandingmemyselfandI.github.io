import { useState } from 'react'
import PropTypes from 'prop-types'
import { UNITS_STRINGS } from '@data/dataUnits'
import UnitsChart from './UnitsChart'
import { dayItems, dayMonth, formatUnits, recentDays, recentWeeks, targetOn } from './units'

const { compare: TEXT, chart: CHART } = UNITS_STRINGS
const WEEKS_SHOWN = 12

const weekItem = (week) => ({
  ...week,
  iso: week.from,
  label: TEXT.weekLabel(dayMonth(week.from), dayMonth(week.to)),
  axis: dayMonth(week.from),
  logged: week.daysLogged > 0,
  missed: week.daysLogged === 0 && week.daysMissed > 0,
  note: TEXT.daysLogged(week.daysLogged, week.daysMissed),
})

/** Compares the log with the targets the person set. It shows their own figures and never comments on them. */
const TargetActual = ({ units, today, onLog, onDay }) => {
  const weeks = recentWeeks(units, today, WEEKS_SHOWN)
  const hasDaily = units.targets.some((target) => target.per === 'day' && target.from <= today)
  const views = [...(hasDaily || weeks.length === 0 ? [7, 30] : []), ...(weeks.length > 0 ? ['weeks'] : [])]
  const first = targetOn(units.targets, today)?.per === 'week' ? 'weeks' : views[0]
  const [chosen, setChosen] = useState(first)
  const view = views.includes(chosen) ? chosen : first
  const isWeeks = view === 'weeks'
  const items = isWeeks ? weeks.map(weekItem) : dayItems(recentDays(units, today, view))

  return (
    <section className='units__compare' aria-labelledby='units-compare-title'>
      <h2 className='units__list-title' id='units-compare-title'>
        {TEXT.title}
      </h2>
      <p>{TEXT.intro}</p>
      <div className='units__form-row'>
        <button type='button' id='units-log-actual' className='units__button' onClick={onLog}>
          {TEXT.log}
        </button>
        <button type='button' className='units__button' onClick={() => onDay(today)}>
          {TEXT.openLog}
        </button>
      </div>
      {views.length > 1 && (
        <div className='units__ranges' role='group' aria-label={TEXT.range}>
          {views.map((option) => (
            <button
              type='button'
              key={option}
              aria-pressed={option === view}
              className={'units__tab' + (option === view ? ' is-active' : '')}
              onClick={() => setChosen(option)}>
              {option === 'weeks' ? TEXT.weeks : TEXT.days(option)}
            </button>
          ))}
        </div>
      )}
      <UnitsChart
        key={view}
        items={items}
        title={isWeeks ? TEXT.weeklyChart : TEXT.dailyChart}
        hint={isWeeks ? TEXT.weekHint : TEXT.dayHint}
        onOpen={onDay}
      />
      <table className='units__table'>
        <thead>
          <tr>
            <th scope='col'>{isWeeks ? TEXT.week : TEXT.day}</th>
            <th scope='col'>{TEXT.target}</th>
            <th scope='col'>{TEXT.actual}</th>
          </tr>
        </thead>
        <tbody>
          {[...items].reverse().map((item) => (
            <tr key={item.iso}>
              <th scope='row'>
                {item.label}
                {item.note && <small>{item.note}</small>}
              </th>
              <td>{item.target === null ? TEXT.none : formatUnits(item.target)}</td>
              <td>{item.logged ? formatUnits(item.units) : item.missed ? CHART.missed : CHART.notLogged}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

TargetActual.propTypes = {
  units: PropTypes.object.isRequired,
  today: PropTypes.string.isRequired,
  onLog: PropTypes.func.isRequired,
  onDay: PropTypes.func.isRequired,
}

export default TargetActual
