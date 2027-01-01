import { useState } from 'react'
import PropTypes from 'prop-types'
import HelpLinks from '@components/sos/HelpLinks'
import { RECOVERY_STRINGS } from '@data/dataRecovery'
import { URGENT_LINKS } from '@data/helpLinks'
import TextField from '../TextField'
import PlanDetails from './PlanDetails'
import Safety from './Safety'
import { hasPlan } from './fields'

const TEXT = RECOVERY_STRINGS.slip

/** What to do after a slip: get safe, follow the plan, and look back only when ready. */
const SlipSteps = ({ step, plan, onStep, onSave, onDone }) => {
  const [ledTo, setLedTo] = useState('')
  const [change, setChange] = useState('')
  const isEmpty = !ledTo.trim() && !change.trim()

  if (step === 'safe') {
    return (
      <>
        <h2>{TEXT.stepSafe}</h2>
        <Safety />
        <HelpLinks links={URGENT_LINKS} urgent />
        <button type='button' className='recovery__button recovery__button--main' onClick={() => onStep('plan')}>
          {TEXT.safeNow}
        </button>
      </>
    )
  }

  if (step === 'plan') {
    return (
      <>
        <h2>{TEXT.stepPlan}</h2>
        {!hasPlan(plan) && <p className='recovery__intro'>{TEXT.noPlan}</p>}
        <PlanDetails plan={plan} />
        <button type='button' className='recovery__button recovery__button--main' onClick={() => onStep('look')}>
          {RECOVERY_STRINGS.next}
        </button>
        <button type='button' className='recovery__button' onClick={() => onStep('safe')}>
          {RECOVERY_STRINGS.back}
        </button>
      </>
    )
  }

  return (
    <form
      className='recovery__form'
      onSubmit={(event) => {
        event.preventDefault()
        onSave({ ledTo, change })
      }}>
      <h2>{TEXT.stepLook}</h2>
      <p>{TEXT.lookIntro}</p>
      <TextField label={TEXT.ledTo} value={ledTo} onChange={setLedTo} />
      <TextField label={TEXT.lookChange} value={change} onChange={setChange} />
      <button type='submit' className='recovery__button recovery__button--main' disabled={isEmpty}>
        {RECOVERY_STRINGS.save}
      </button>
      <button type='button' className='recovery__button' onClick={onDone}>
        {TEXT.notNow}
      </button>
    </form>
  )
}

SlipSteps.propTypes = {
  step: PropTypes.oneOf(['safe', 'plan', 'look']).isRequired,
  plan: PropTypes.object.isRequired,
  onStep: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
  onDone: PropTypes.func.isRequired,
}

export default SlipSteps
