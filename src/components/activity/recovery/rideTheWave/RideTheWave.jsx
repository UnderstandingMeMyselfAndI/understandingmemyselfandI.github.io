import { useEffect, useState } from 'react'
import useAppStore from '@store/useAppStore'
import { RECOVERY_STRINGS } from '@data/dataRecovery'
import { WAVE_ID } from '@data/screens'
import RecoveryScreen from '../RecoveryScreen'
import Scale from '../Scale'
import UrgeAfter from '../UrgeAfter'
import Wave from './Wave'
import './rideTheWave.scss'

const TEXT = RECOVERY_STRINGS.wave
const LENGTHS = [3, 5, 10]
const MINUTE = 60_000

const clock = (ms) => {
  const seconds = Math.ceil(ms / 1000)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

/** Keeps the screen on during a ride, in browsers that can. */
function useAwake(active) {
  useEffect(() => {
    if (!active) return undefined
    let lock = null
    let done = false
    const ask = () =>
      navigator.wakeLock
        ?.request('screen')
        .then((given) => (done ? given.release() : (lock = given)))
        .catch(() => {})
    // The browser lets go whenever the app is hidden.
    const onVisible = () => document.visibilityState === 'visible' && ask()
    ask()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      done = true
      lock?.release().catch(() => {})
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [active])
}

/** A timer to sit through an urge with. It keeps nothing unless the person adds the ride to their urge log. */
const RideTheWave = () => {
  const setActivity = useAppStore((s) => s.setActivity)
  const [before, setBefore] = useState(null)
  const [minutes, setMinutes] = useState(5)
  const [startedAt, setStartedAt] = useState(null)
  const [now, setNow] = useState(0)
  const [stopped, setStopped] = useState(false)

  // Worked out from the clock, so the ride keeps time while the phone sleeps.
  const passed = startedAt === null ? 0 : Math.max(0, now - startedAt)
  const length = minutes * MINUTE
  const step = startedAt === null ? 'start' : stopped || passed >= length ? 'after' : 'riding'
  const riding = step === 'riding'

  useEffect(() => {
    if (!riding) return undefined
    const timer = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(timer)
  }, [riding])
  useAwake(riding)

  const start = () => {
    const time = Date.now()
    setStartedAt(time)
    setNow(time)
    setStopped(false)
  }

  const again = (after) => {
    setBefore(after)
    setStartedAt(null)
  }

  const progress = Math.min(passed / length, 1)
  const guide = TEXT.guide[Math.min(Math.floor(progress * TEXT.guide.length), TEXT.guide.length - 1)]

  return (
    <RecoveryScreen id={WAVE_ID} name='ride-the-wave' view={step} onClose={() => setActivity(-1)}>
      {step === 'start' && (
        <>
          <p className='recovery__intro'>{TEXT.intro}</p>
          <Scale label={TEXT.before} value={before} onChange={setBefore} />
          <fieldset className='wave__lengths'>
            <legend>{TEXT.length}</legend>
            {LENGTHS.map((n) => (
              <label key={n}>
                <input type='radio' name='wave-length' checked={minutes === n} onChange={() => setMinutes(n)} />
                <span>{TEXT.minutes(n)}</span>
              </label>
            ))}
          </fieldset>
          <button type='button' id='wave-start' className='recovery__button recovery__button--main' onClick={start}>
            {TEXT.start}
          </button>
        </>
      )}
      {riding && (
        <div className='wave__ride'>
          <p className='wave__guide' aria-live='polite'>
            {guide}
          </p>
          <Wave progress={progress} />
          <p className='wave__clock' role='timer'>
            <strong>{clock(length - passed)}</strong> {TEXT.left}
          </p>
          <button type='button' className='recovery__button' onClick={() => setStopped(true)}>
            {TEXT.stop}
          </button>
        </div>
      )}
      {step === 'after' && (
        <UrgeAfter text={TEXT} before={before} startedAt={startedAt} playedFor={Math.min(passed, length)} onAgain={again} />
      )}
    </RecoveryScreen>
  )
}

export default RideTheWave
