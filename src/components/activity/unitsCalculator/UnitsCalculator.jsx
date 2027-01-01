import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import useAppStore from '@store/useAppStore'
import ActivityHeader from '@ui/activityHeader/ActivityHeader'
import { UNITS_STRINGS } from '@data/dataUnits'
import { todayIso } from '@utils/formatSmallWinDate'
import { onBeforeLock } from '@utils/sessionLock'
import { offerSecurity } from '@utils/securityOffer'
import { flushUnits, loadUnits, saveUnits } from '@utils/unitsStorage'
import AddDrink from './AddDrink'
import Calculator from './Calculator'
import DayLog from './DayLog'
import History from './History'
import TaperPlan from './TaperPlan'
import TestData from './TestData'
import { hasTestData } from './hasTestData'
import { withCount, withDay, withDrink, withDrinks } from './units'
import './unitsCalculator.scss'

const TABS = ['calculator', 'tracker', 'plan']

onBeforeLock(flushUnits)

/** The calculator opens first and works on its own. The tracker and the taper planner are optional. */
const UnitsCalculator = () => {
  const setActivity = useAppStore((s) => s.setActivity)
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'error'
  const [saveFailed, setSaveFailed] = useState(false)
  const [units, setUnits] = useState(null)
  const [tab, setTab] = useState('calculator')
  const [sum, setSum] = useState([]) // the calculator's drinks, never saved
  const [chosenDay, setChosenDay] = useState(null) // null follows the calendar past midnight
  const [adding, setAdding] = useState(false)
  const latest = useRef(null)
  const scroller = useRef(null)
  const scrolledTo = useRef(0) // where to go back to after adding a drink

  const today = todayIso()
  const day = chosenDay ?? today

  useEffect(() => {
    let cancelled = false
    loadUnits()
      .then((saved) => {
        if (cancelled) return
        latest.current = saved
        setUnits(saved)
        setStatus('ready')
      })
      .catch(() => !cancelled && setStatus('error'))
    return () => {
      cancelled = true
    }
  }, [])

  /** Changes what is stored. `change` gets the newest data, so quick taps never undo each other. */
  const update = (change) => {
    latest.current = { ...latest.current, ...change(latest.current) }
    setUnits(latest.current)
    saveUnits(latest.current)
      .then(() => setSaveFailed(false))
      .catch(() => setSaveFailed(true))
  }

  const setDay = (change, iso = day) => update(({ days }) => ({ days: withDay(days, iso, change(days[iso])) }))

  useLayoutEffect(() => {
    scroller.current.scrollTop = adding ? 0 : scrolledTo.current
  }, [adding])

  const startAdding = () => {
    const { scrollTop } = scroller.current
    // From the taper plan, come back to the graph that the drink changes.
    const graph = scroller.current.querySelector('.units__compare')
    const toGraph = graph ? graph.getBoundingClientRect().top - scroller.current.getBoundingClientRect().top : 0
    scrolledTo.current = scrollTop + toGraph
    setAdding(true)
  }

  const addDrink = (drink, count) => {
    if (tab === 'calculator') setSum((drinks) => withDrink({ drinks }, drink, count).drinks)
    // The taper plan logs for today, whichever day the tracker was left on.
    else setDay((current) => withDrink(current, drink, count), tab === 'plan' ? today : day)
    setAdding(false)
    offerSecurity()
  }

  const openTab = (name) => {
    setTab(name)
    scroller.current?.scrollTo(0, 0)
  }

  const openDay = (iso) => {
    setChosenDay(iso === today ? null : iso)
    openTab('tracker')
  }

  const logSum = () => {
    update(({ days }) => ({ days: withDay(days, today, withDrinks(days[today], sum)) }))
    setSum([])
    openDay(today)
  }

  const handleClose = () => (adding ? setAdding(false) : setActivity(-1))

  return (
    <section id='activity-units-calculator' className='activity activity-units-calculator activity--titled fixed open'>
      <ActivityHeader id={5} onClose={handleClose} />
      <div className='units' ref={scroller}>
        {saveFailed && (
          <p className='units__error' role='alert'>
            {UNITS_STRINGS.saveError}
          </p>
        )}
        {adding && (
          <AddDrink
            custom={units?.custom ?? []}
            onAdd={addDrink}
            onRemember={tab !== 'calculator' ? (drink) => update(({ custom }) => ({ custom: [...custom, drink] })) : undefined}
            onForget={(drink) => update(({ custom }) => ({ custom: custom.filter((other) => other.id !== drink.id) }))}
            onClose={() => setAdding(false)}
          />
        )}
        {!adding && (
          <>
            <div className='units__tabs' role='tablist' aria-label={UNITS_STRINGS.tabsLabel}>
              {TABS.map((name) => (
                <button
                  type='button'
                  role='tab'
                  key={name}
                  id={`units-tab-${name}`}
                  aria-selected={tab === name}
                  aria-controls='units-panel'
                  className={'units__tab' + (tab === name ? ' is-active' : '')}
                  onClick={() => openTab(name)}>
                  {UNITS_STRINGS.tabs[name]}
                </button>
              ))}
            </div>
            {tab !== 'calculator' && status === 'ready' && hasTestData() && (
              <TestData units={units} today={today} onChange={update} />
            )}
            <div className='units__panel' id='units-panel' role='tabpanel' aria-labelledby={`units-tab-${tab}`}>
              {tab === 'calculator' && (
                <Calculator
                  drinks={sum}
                  onCount={(id, count) => setSum((drinks) => withCount({ drinks }, id, count).drinks)}
                  onAdd={startAdding}
                  onClear={() => setSum([])}
                  onLog={status === 'ready' ? logSum : undefined}
                />
              )}
              {tab !== 'calculator' && status === 'error' && <p role='alert'>{UNITS_STRINGS.loadError}</p>}
              {tab === 'tracker' && status === 'ready' && (
                <DayLog
                  units={units}
                  day={day}
                  today={today}
                  onDay={openDay}
                  onChange={setDay}
                  onAdd={startAdding}
                />
              )}
              {tab === 'tracker' && status === 'ready' && <History units={units} today={today} onDay={openDay} />}
              {tab === 'plan' && status === 'ready' && (
                <TaperPlan
                  units={units}
                  today={today}
                  onLog={startAdding}
                  onDay={openDay}
                  onAgree={() => update(() => ({ warningAgreedAt: new Date().toISOString() }))}
                  onTargets={(change) => {
                    update(({ targets }) => ({ targets: change(targets) }))
                    offerSecurity()
                  }}
                />
              )}
            </div>
          </>
        )}
      </div>
    </section>
  )
}

export default UnitsCalculator
