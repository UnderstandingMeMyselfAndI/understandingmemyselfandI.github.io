import { useState } from 'react'
import useAppStore from '@store/useAppStore'
import { RECOVERY_STRINGS } from '@data/dataRecovery'
import { GOOD_THINGS_ID } from '@data/screens'
import { formatSmallWinDate } from '@utils/formatSmallWinDate'
import { goodThings } from '@utils/recoveryStorage'
import RecoveryScreen from '../RecoveryScreen'
import usePrivateRecord from '../usePrivateRecord'
import { helpedIn, sayWhen, withItem, withoutItem } from '../recovery'
import GoodThingForm from './GoodThingForm'
import GoodThingDetails from './GoodThingDetails'
import Ideas from './Ideas'

const TEXT = RECOVERY_STRINGS.good

const blank = (text = '') => ({ id: crypto.randomUUID(), text, on: '', done: '', felt: '' })

/** Plans for things worth doing, and a note of which ones helped. */
const GoodThings = () => {
  const setActivity = useAppStore((s) => s.setActivity)
  const { status, data, update, saveFailed } = usePrivateRecord(goodThings)
  const [editing, setEditing] = useState(null) // the one in the form
  const [openID, setOpenID] = useState(null) // the one being looked at
  const [choosing, setChoosing] = useState(false)

  const items = data?.items ?? []
  const open = items.find(({ id }) => id === openID)
  // Dated ones first, soonest at the top.
  const todo = items.filter(({ done }) => !done).toSorted((a, b) => (a.on || '9999').localeCompare(b.on || '9999'))
  const done = items.filter((item) => item.done).toSorted((a, b) => b.done.localeCompare(a.done))
  const helped = helpedIn(done)
  const view = editing ? 'form' : open ? openID : choosing ? 'ideas' : 'home'

  const change = (item) => update(({ items: saved }) => ({ items: withItem(saved, item) }))

  const save = (item) => {
    change(item)
    setEditing(null)
    setOpenID(null)
    setChoosing(false)
  }

  const handleClose = () => {
    if (editing) setEditing(null)
    else if (open) setOpenID(null)
    else if (choosing) setChoosing(false)
    else setActivity(-1)
  }

  const listOf = (list, sayDate) => (
    <ul className='recovery__list'>
      {list.map((item) => (
        <li key={item.id}>
          <button type='button' className='recovery__item' onClick={() => setOpenID(item.id)}>
            <strong>{item.text}</strong>
            {sayDate(item) && <span>{sayDate(item)}</span>}
            {item.felt && <span>{TEXT.feltIs[item.felt]}</span>}
          </button>
        </li>
      ))}
    </ul>
  )

  return (
    <RecoveryScreen
      id={GOOD_THINGS_ID}
      name='good-things'
      view={view}
      status={status}
      saveFailed={saveFailed}
      onClose={handleClose}>
      {view === 'form' && (
        <GoodThingForm
          initial={editing}
          isNew={!items.some(({ id }) => id === editing.id)}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      )}
      {view === 'ideas' && <Ideas onChoose={(text) => setEditing(blank(text))} onBack={() => setChoosing(false)} />}
      {view === openID && (
        <GoodThingDetails
          item={open}
          onChange={change}
          onEdit={() => setEditing(open)}
          onAgain={() => setEditing(blank(open.text))}
          onBack={() => setOpenID(null)}
          onDelete={() => update(({ items: saved }) => ({ items: withoutItem(saved, open.id) }))}
        />
      )}
      {view === 'home' && (
        <>
          <p className='recovery__intro'>{TEXT.intro}</p>
          <button
            type='button'
            id='good-add'
            className='recovery__button recovery__button--main'
            onClick={() => setEditing(blank())}>
            {TEXT.add}
          </button>
          <button type='button' id='good-ideas' className='recovery__button' onClick={() => setChoosing(true)}>
            {TEXT.idea}
          </button>
          {helped.length > 0 && (
            <section className='recovery__card'>
              <h2>{TEXT.lifts}</h2>
              <ul>
                {helped.map((text) => (
                  <li key={text} className='recovery__written'>
                    {text}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section>
            <h2>{TEXT.todo}</h2>
            {todo.length === 0 && <p>{TEXT.empty}</p>}
            {listOf(todo, ({ on }) => on && formatSmallWinDate(on))}
          </section>
          {done.length > 0 && (
            <section>
              <h2>{TEXT.done}</h2>
              {listOf(done, (item) => sayWhen(item.done))}
            </section>
          )}
          <p className='recovery__quiet'>{RECOVERY_STRINGS.private}</p>
        </>
      )}
    </RecoveryScreen>
  )
}

export default GoodThings
