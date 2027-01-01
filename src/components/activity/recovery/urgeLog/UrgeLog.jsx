import { useState } from 'react'
import useAppStore from '@store/useAppStore'
import useUrgeDraftStore from '@store/useUrgeDraftStore'
import { RECOVERY_STRINGS, TRIGGERS } from '@data/dataRecovery'
import { URGE_LOG_ID, WAVE_ID } from '@data/screens'
import { urgeLog } from '@utils/recoveryStorage'
import RecoveryScreen from '../RecoveryScreen'
import usePrivateRecord from '../usePrivateRecord'
import { localDateTime, sayWhen, withItem, withoutItem } from '../recovery'
import UrgeForm from './UrgeForm'
import UrgePatterns from './UrgePatterns'
import './urgeLog.scss'

const TEXT = RECOVERY_STRINGS.urges
const LABELS = Object.fromEntries(TRIGGERS.map(({ id, label }) => [id, label]))

const blank = (draft) => ({
  id: crypto.randomUUID(),
  at: localDateTime(),
  strength: null,
  after: null,
  triggers: [],
  note: '',
  did: '',
  next: '',
  ...draft,
})

const UrgeLog = () => {
  const setActivity = useAppStore((s) => s.setActivity)
  const setDraft = useUrgeDraftStore((s) => s.setDraft)
  const { status, data, update, saveFailed } = usePrivateRecord(urgeLog)
  // The urge being written, or null. One may be on its way from Ride the Wave.
  const [open, setOpen] = useState(() => {
    const { draft } = useUrgeDraftStore.getState()
    return draft && blank(draft)
  })

  const entries = (data?.entries ?? []).toSorted((a, b) => b.at.localeCompare(a.at))
  const isSaved = entries.some(({ id }) => id === open?.id)

  const closeForm = () => {
    setDraft(null)
    setOpen(null)
  }

  const save = (entry) => {
    update(({ entries: saved }) => ({ entries: withItem(saved, entry) }))
    closeForm()
  }

  const remove = () => {
    update(({ entries: saved }) => ({ entries: withoutItem(saved, open.id) }))
    closeForm()
  }

  return (
    <RecoveryScreen
      id={URGE_LOG_ID}
      name='urge-log'
      view={open?.id}
      status={status}
      saveFailed={saveFailed}
      onClose={() => (open ? closeForm() : setActivity(-1))}>
      {open && (
        <UrgeForm key={open.id} initial={open} onSave={save} onCancel={closeForm} onDelete={isSaved ? remove : undefined} />
      )}
      {!open && (
        <>
          <p className='recovery__intro'>{TEXT.intro}</p>
          <button
            type='button'
            id='urge-add'
            className='recovery__button recovery__button--main'
            onClick={() => setOpen(blank())}>
            {TEXT.add}
          </button>
          <button type='button' id='urge-ride' className='recovery__button' onClick={() => setActivity(WAVE_ID)}>
            {TEXT.ride}
          </button>
          {entries.length > 0 && <UrgePatterns entries={entries} />}
          <section aria-labelledby='urge-list'>
            <h2 id='urge-list'>{TEXT.list}</h2>
            {entries.length === 0 && <p>{TEXT.empty}</p>}
            <ul className='recovery__list'>
              {entries.map((entry) => (
                <li key={entry.id}>
                  <button type='button' className='recovery__item' onClick={() => setOpen(entry)}>
                    <strong>{sayWhen(entry.at)}</strong>
                    <span>{TEXT.strengthIs(entry.strength, entry.after)}</span>
                    {entry.triggers.length > 0 && <span>{entry.triggers.map((id) => LABELS[id]).join(', ')}</span>}
                    {entry.note && <span className='recovery__excerpt'>{entry.note}</span>}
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

export default UrgeLog
