import { useState } from 'react'
import useAppStore from '@store/useAppStore'
import { RECOVERY_STRINGS } from '@data/dataRecovery'
import { FUTURE_ME_ID } from '@data/screens'
import { futureMe } from '@utils/recoveryStorage'
import RecoveryScreen from '../RecoveryScreen'
import usePrivateRecord from '../usePrivateRecord'
import { withItem, withoutItem } from '../recovery'
import TargetDetails from './TargetDetails'
import TargetForm from './TargetForm'
import './futureMe.scss'

const TEXT = RECOVERY_STRINGS.future
const MAX_TARGETS = 10

const blank = () => ({
  id: crypto.randomUUID(),
  title: '',
  picture: '',
  by: '',
  steps: [],
  obstacle: '',
  response: '',
  reached: false,
})

/** Targets to work towards. Keep this positive: picturing bad outcomes may make urges harder. */
const FutureMe = () => {
  const setActivity = useAppStore((s) => s.setActivity)
  const { status, data, update, saveFailed } = usePrivateRecord(futureMe)
  const [editing, setEditing] = useState(null) // the target in the form
  const [openID, setOpenID] = useState(null) // the target being looked at

  const targets = data?.targets ?? []
  const open = targets.find(({ id }) => id === openID)
  const isSaved = targets.some(({ id }) => id === editing?.id)
  // Reached ones go last.
  const sorted = targets.toSorted((a, b) => a.reached - b.reached)

  const change = (target) => update(({ targets: saved }) => ({ targets: withItem(saved, target) }))

  const save = (target) => {
    change(target)
    setEditing(null)
    setOpenID(target.id)
  }

  const handleClose = () => {
    if (editing) setEditing(null)
    else if (open) setOpenID(null)
    else setActivity(-1)
  }

  return (
    <RecoveryScreen
      id={FUTURE_ME_ID}
      name='future-me'
      view={editing ? 'form' : (openID ?? 'home')}
      status={status}
      saveFailed={saveFailed}
      onClose={handleClose}>
      {editing && <TargetForm initial={editing} isNew={!isSaved} onSave={save} onCancel={() => setEditing(null)} />}
      {!editing && open && (
        <TargetDetails
          target={open}
          onChange={change}
          onEdit={() => setEditing(open)}
          onBack={() => setOpenID(null)}
          onDelete={() => update(({ targets: saved }) => ({ targets: withoutItem(saved, open.id) }))}
        />
      )}
      {!editing && !open && (
        <>
          <p className='recovery__intro'>{TEXT.intro}</p>
          {targets.length === 0 && <p>{TEXT.empty}</p>}
          <ul className='recovery__list'>
            {sorted.map(({ id, title, steps, reached }) => (
              <li key={id}>
                <button type='button' className='recovery__item' onClick={() => setOpenID(id)}>
                  <strong>{title}</strong>
                  {reached && <span>{TEXT.reached}</span>}
                  {!reached && steps.length > 0 && (
                    <span>{TEXT.stepsDone(steps.filter(({ done }) => done).length, steps.length)}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
          {targets.length < MAX_TARGETS ? (
            <button
              type='button'
              id='future-add'
              className='recovery__button recovery__button--main'
              onClick={() => setEditing(blank())}>
              {TEXT.add}
            </button>
          ) : (
            <p>{TEXT.full(MAX_TARGETS)}</p>
          )}
          <p className='recovery__quiet'>{RECOVERY_STRINGS.private}</p>
        </>
      )}
    </RecoveryScreen>
  )
}

export default FutureMe
