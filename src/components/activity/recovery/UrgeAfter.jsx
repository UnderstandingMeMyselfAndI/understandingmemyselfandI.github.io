import { useState } from 'react'
import PropTypes from 'prop-types'
import useAppStore from '@store/useAppStore'
import useUrgeDraftStore from '@store/useUrgeDraftStore'
import { SOS_ID, URGE_LOG_ID } from '@data/screens'
import Scale from './Scale'
import { localDateTime } from './recovery'

/** Rates the urge again at the end, and offers to add it to the urge log. Nothing is kept otherwise. */
const UrgeAfter = ({ text, before, startedAt, playedFor, onAgain }) => {
  const setActivity = useAppStore((s) => s.setActivity)
  const setDraft = useUrgeDraftStore((s) => s.setDraft)
  const [after, setAfter] = useState(null)

  const log = () => {
    const minutes = Math.max(1, Math.round(playedFor / 60_000))
    setDraft({ at: localDateTime(new Date(startedAt)), strength: before, after, did: text.did(minutes) })
    setActivity(URGE_LOG_ID)
  }

  return (
    <>
      <Scale label={text.after} value={after} onChange={setAfter} />
      <p className='recovery__intro' aria-live='polite'>
        {after !== null && before !== null && (after < before ? text.lower(before, after) : text.same)}
      </p>
      <button type='button' className='recovery__button recovery__button--main' onClick={log}>
        {text.log}
      </button>
      <div className='recovery__row'>
        <button type='button' className='recovery__button' onClick={() => onAgain(after)}>
          {text.again}
        </button>
        <button type='button' className='recovery__button' onClick={() => setActivity(SOS_ID)}>
          {text.support}
        </button>
      </div>
    </>
  )
}

UrgeAfter.propTypes = {
  text: PropTypes.object.isRequired,
  before: PropTypes.number,
  startedAt: PropTypes.number.isRequired,
  playedFor: PropTypes.number.isRequired,
  onAgain: PropTypes.func.isRequired,
}

export default UrgeAfter
