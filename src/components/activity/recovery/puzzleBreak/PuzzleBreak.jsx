import { useEffect, useState } from 'react'
import useAppStore from '@store/useAppStore'
import { RECOVERY_STRINGS } from '@data/dataRecovery'
import { PUZZLE_ID } from '@data/screens'
import RecoveryScreen from '../RecoveryScreen'
import Scale from '../Scale'
import UrgeAfter from '../UrgeAfter'
import Puzzle from './Puzzle'
import './puzzleBreak.scss'

const TEXT = RECOVERY_STRINGS.puzzle
const ENOUGH = 3 * 60_000 // about what studies of puzzles and cravings used

/** Something absorbing to do until an urge eases. It keeps nothing unless the person adds it to their urge log. */
const PuzzleBreak = () => {
  const setActivity = useAppStore((s) => s.setActivity)
  const [step, setStep] = useState('start') // 'start' | 'play' | 'after'
  const [before, setBefore] = useState(null)
  const [level, setLevel] = useState('easy')
  const [round, setRound] = useState(0)
  const [times, setTimes] = useState(null) // { from, to }
  const [enough, setEnough] = useState(false)

  useEffect(() => {
    if (step !== 'play') return undefined
    const timer = setTimeout(() => setEnough(true), ENOUGH)
    return () => clearTimeout(timer)
  }, [step])

  const start = () => {
    setTimes({ from: Date.now() })
    setEnough(false)
    setStep('play')
  }

  const finish = () => {
    setTimes({ ...times, to: Date.now() })
    setStep('after')
  }

  const again = (after) => {
    setBefore(after)
    setStep('start')
  }

  return (
    <RecoveryScreen id={PUZZLE_ID} name='puzzle-break' view={step} onClose={() => setActivity(-1)}>
      {step === 'start' && (
        <>
          <p className='recovery__intro'>{TEXT.intro}</p>
          <Scale label={TEXT.before} value={before} onChange={setBefore} />
          <fieldset className='recovery__thirds puzzle__levels'>
            <legend>{TEXT.level}</legend>
            {Object.entries(TEXT.levels).map(([id, label]) => (
              <label key={id}>
                <input type='radio' name='puzzle-level' checked={level === id} onChange={() => setLevel(id)} />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
          <button type='button' id='puzzle-start' className='recovery__button recovery__button--main' onClick={start}>
            {TEXT.start}
          </button>
        </>
      )}
      {step === 'play' && (
        <>
          <Puzzle key={round} level={level} onAnother={() => setRound(round + 1)} />
          <p role='status'>{enough && TEXT.time}</p>
          <button type='button' className='recovery__button' onClick={finish}>
            {TEXT.finish}
          </button>
        </>
      )}
      {step === 'after' && (
        <UrgeAfter
          text={TEXT}
          before={before}
          startedAt={times.from}
          playedFor={times.to - times.from}
          onAgain={again}
        />
      )}
    </RecoveryScreen>
  )
}

export default PuzzleBreak
