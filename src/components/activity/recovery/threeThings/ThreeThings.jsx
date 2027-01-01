import { useState } from 'react'
import useAppStore from '@store/useAppStore'
import { RECOVERY_STRINGS } from '@data/dataRecovery'
import { THREE_THINGS_ID } from '@data/screens'
import { formatSmallWinDate, toIsoDate } from '@utils/formatSmallWinDate'
import { threeThings } from '@utils/recoveryStorage'
import RecoveryScreen from '../RecoveryScreen'
import usePrivateRecord from '../usePrivateRecord'
import { withItem, withoutItem } from '../recovery'
import DayForm from './DayForm'

const TEXT = RECOVERY_STRINGS.three

/** Good things from a day. Wins are what someone did, and go in the Book of Small Wins. Never add streaks here. */
const ThreeThings = () => {
  const setActivity = useAppStore((s) => s.setActivity)
  const { status, data, update, saveFailed } = usePrivateRecord(threeThings)
  const [open, setOpen] = useState(null) // the day in the form

  const days = (data?.days ?? []).toSorted((a, b) => b.on.localeCompare(a.on))
  const today = days.find(({ on }) => on === toIsoDate(new Date()))
  const isSaved = days.some(({ id }) => id === open?.id)

  // The date is taken on tapping, as the app may have been open since yesterday.
  const openToday = () => {
    const on = toIsoDate(new Date())
    setOpen(days.find((day) => day.on === on) ?? { id: crypto.randomUUID(), on, things: [] })
  }

  const save = (day) => {
    update(({ days: saved }) => ({ days: withItem(saved, day) }))
    setOpen(null)
  }

  const remove = () => {
    update(({ days: saved }) => ({ days: withoutItem(saved, open.id) }))
    setOpen(null)
  }

  return (
    <RecoveryScreen
      id={THREE_THINGS_ID}
      name='three-things'
      view={open?.id}
      status={status}
      saveFailed={saveFailed}
      onClose={() => (open ? setOpen(null) : setActivity(-1))}>
      {open && <DayForm initial={open} onSave={save} onCancel={() => setOpen(null)} onDelete={isSaved ? remove : undefined} />}
      {!open && (
        <>
          <p className='recovery__intro'>{TEXT.intro}</p>
          <button
            type='button'
            id='three-today'
            className='recovery__button recovery__button--main'
            onClick={openToday}>
            {today ? TEXT.changeToday : TEXT.today}
          </button>
          <section>
            <h2>{TEXT.past}</h2>
            {days.length === 0 && <p>{TEXT.empty}</p>}
            <ul className='recovery__list'>
              {days.map((day) => (
                <li key={day.id}>
                  <button type='button' className='recovery__item' onClick={() => setOpen(day)}>
                    <strong>{formatSmallWinDate(day.on)}</strong>
                    {day.things.map(({ what }, i) => (
                      <span key={i}>{what}</span>
                    ))}
                  </button>
                </li>
              ))}
            </ul>
          </section>
          <p className='recovery__quiet'>{RECOVERY_STRINGS.private}</p>
        </>
      )}
    </RecoveryScreen>
  )
}

export default ThreeThings
