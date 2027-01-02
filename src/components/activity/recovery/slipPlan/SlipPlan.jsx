import { useState } from 'react'
import useAppStore from '@store/useAppStore'
import HelpLinks from '@components/sos/HelpLinks'
import { RECOVERY_STRINGS } from '@data/dataRecovery'
import { URGENT_LINKS } from '@data/helpLinks'
import { SLIP_PLAN_ID } from '@data/screens'
import { slipPlan } from '@utils/recoveryStorage'
import RecoveryScreen from '../RecoveryScreen'
import DeleteButton from '../DeleteButton'
import usePrivateRecord from '../usePrivateRecord'
import { localDateTime, sayWhen, withoutItem } from '../recovery'
import GoodToKnow from './GoodToKnow'
import PlanDetails from './PlanDetails'
import PlanForm from './PlanForm'
import SlipSteps from './SlipSteps'
import { hasPlan } from './fields'
import './slipPlan.scss'

const TEXT = RECOVERY_STRINGS.slip

const SlipPlan = () => {
  const setActivity = useAppStore((s) => s.setActivity)
  const { status, data: plan, update, saveFailed } = usePrivateRecord(slipPlan)
  const [view, setView] = useState('home') // 'home' | 'form' | 'plan' | 'look'

  const home = () => setView('home')
  const isWritten = hasPlan(plan)

  const saveSlip = (slip) => {
    const entry = { id: crypto.randomUUID(), at: localDateTime(), ...slip }
    update(({ slips }) => ({ slips: [entry, ...slips] }))
    home()
  }

  return (
    <RecoveryScreen
      id={SLIP_PLAN_ID}
      name='slip-plan'
      view={view}
      status={status}
      saveFailed={saveFailed}
      onClose={() => (view === 'home' ? setActivity(-1) : home())}>
      {view === 'form' && (
        <PlanForm
          initial={plan}
          onSave={(fields) => {
            update(() => fields)
            home()
          }}
          onCancel={home}
        />
      )}
      {(view === 'plan' || view === 'look') && (
        <SlipSteps step={view} plan={plan} onStep={setView} onSave={saveSlip} onDone={home} />
      )}
      {view === 'home' && plan && (
        <>
          <p className='recovery__intro'>{TEXT.intro}</p>
          <button
            type='button'
            id='slip-now'
            className='recovery__button recovery__button--main'
            onClick={() => setView('plan')}>
            {TEXT.slipped}
          </button>
          <section className='recovery__card' id='slip-my-plan' aria-labelledby='slip-plan-title'>
            <h2 id='slip-plan-title'>{TEXT.plan}</h2>
            {isWritten ? <PlanDetails plan={plan} /> : <p>{TEXT.empty}</p>}
            <button type='button' className='recovery__button' onClick={() => setView('form')}>
              {isWritten ? TEXT.change : TEXT.write}
            </button>
          </section>
          <GoodToKnow />
          <HelpLinks links={URGENT_LINKS} />
          {plan.slips.length > 0 && (
            <section aria-labelledby='slip-past'>
              <h2 id='slip-past'>{TEXT.past}</h2>
              <ul className='recovery__list'>
                {plan.slips.map(({ id, at, ledTo, change }) => (
                  <li key={id} className='recovery__card'>
                    <strong>{sayWhen(at)}</strong>
                    {ledTo && (
                      <>
                        <h3>{TEXT.ledTo}</h3>
                        <p className='recovery__written'>{ledTo}</p>
                      </>
                    )}
                    {change && (
                      <>
                        <h3>{TEXT.lookChange}</h3>
                        <p className='recovery__written'>{change}</p>
                      </>
                    )}
                    <DeleteButton
                      title={TEXT.deleteTitle}
                      onDelete={() => update(({ slips }) => ({ slips: withoutItem(slips, id) }))}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p className='recovery__quiet'>{RECOVERY_STRINGS.private}</p>
        </>
      )}
    </RecoveryScreen>
  )
}

export default SlipPlan
