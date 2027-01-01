import { useState } from 'react'
import PropTypes from 'prop-types'
import IconCautionTriangle from '@icons/IconCautionTriangle'
import HelpLinks from '@components/sos/HelpLinks'
import Dialog from '@ui/dialog/Dialog'
import PlanForm from './PlanForm'
import PlanReview, { Schedule } from './PlanReview'
import TargetActual from './TargetActual'
import { UNITS_STRINGS } from '@data/dataUnits'
import { URGENT_LINKS } from '@data/helpLinks'
import { formFor, nextTarget, pausePlan, planTargets, resumedTargets, resumePlan, withPlan } from './taper'
import { perText, plainDate, targetOn } from './units'

const TEXT = UNITS_STRINGS.plan

const Warning = () => (
  <div className='units__warning' role='note' aria-labelledby='units-warning-title'>
    <h2 id='units-warning-title'>
      <IconCautionTriangle /> {TEXT.warningTitle}
    </h2>
    {TEXT.warning.map((text) => (
      <p key={text}>{text}</p>
    ))}
  </div>
)

const Emergency = () => (
  <div className='units__card units__emergency'>
    <h2>{TEXT.emergencyTitle}</h2>
    <ul>
      {TEXT.emergency.map((sign) => (
        <li key={sign}>{sign}</li>
      ))}
    </ul>
    <h2>{TEXT.unwellTitle}</h2>
    <p>{TEXT.unwell}</p>
    <HelpLinks links={URGENT_LINKS} urgent />
  </div>
)

const Agree = ({ onAgree }) => {
  const [checked, setChecked] = useState(false)
  return (
    <div className='units__agree'>
      <label>
        <input type='checkbox' checked={checked} onChange={(event) => setChecked(event.target.checked)} />
        {TEXT.agree}
      </label>
      <button type='button' className='units__button units__button--main' disabled={!checked} onClick={onAgree}>
        {TEXT.start}
      </button>
    </div>
  )
}

/** The saved plan: today's target, the next one, and all of them. */
const PlanSummary = ({ units, today, onPause, onResume, onChange, onDelete }) => {
  const { plan, targets } = units
  const current = targetOn(targets, today)
  const next = nextTarget(targets, today)

  return (
    <section className='units__card units__plan' aria-labelledby='units-plan-title'>
      <h2 id='units-plan-title'>{TEXT.yours}</h2>
      <p className='units__plan-now'>{current ? TEXT.current(perText(current)) : TEXT.notStarted}</p>
      <p>
        {plan.paused && TEXT.paused}
        {!plan.paused && (next ? TEXT.next(perText(next), plainDate(next.from)) : TEXT.finished)}
      </p>
      <p className='units__quiet'>{TEXT.rule(plan)}</p>
      <div className='units__form-row'>
        {plan.paused && (
          <button type='button' className='units__button units__button--main' onClick={onResume}>
            {TEXT.resume}
          </button>
        )}
        {!plan.paused && plan.from <= today && next && (
          <button type='button' className='units__button' onClick={onPause}>
            {TEXT.pause}
          </button>
        )}
        <button type='button' className='units__button' onClick={onChange}>
          {TEXT.change}
        </button>
        <button type='button' className='units__button' onClick={onDelete}>
          {TEXT.delete}
        </button>
      </div>
      <details className='units__about'>
        <summary>{TEXT.all}</summary>
        <Schedule targets={targets} current={current} />
      </details>
    </section>
  )
}

const TaperPlan = ({ units, today, onAgree, onPlan, onLog, onDay }) => {
  // null, or what is open: { form } to fill in, { form, plan } to check it, or 'resume' to check what is left
  const [open, setOpen] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  if (!units.warningAgreedAt) {
    return (
      <>
        <Warning />
        <Agree onAgree={onAgree} />
        <Emergency />
      </>
    )
  }

  const { plan, targets } = units
  const current = targetOn(targets, today)
  const close = () => setOpen(null)
  const save = (change) => {
    onPlan(change)
    close()
  }

  return (
    <>
      <Warning />
      {!plan && !open && (
        <>
          <p>{TEXT.empty}</p>
          <button type='button' className='units__button units__button--main' onClick={() => setOpen({})}>
            {TEXT.create}
          </button>
        </>
      )}
      {plan && !open && (
        <PlanSummary
          units={units}
          today={today}
          onPause={() => onPlan((latest) => pausePlan(latest, today))}
          onResume={() => setOpen('resume')}
          onChange={() => setOpen({ form: formFor(plan, targets, today) })}
          onDelete={() => setIsDeleting(true)}
        />
      )}
      {open === 'resume' && (
        <PlanReview
          targets={resumedTargets(units, today)}
          current={current}
          confirmLabel={TEXT.resume}
          backLabel={TEXT.cancel}
          onConfirm={() => save((latest) => resumePlan(latest, today))}
          onBack={close}
        />
      )}
      {open && open !== 'resume' && !open.plan && (
        <PlanForm
          initial={open.form}
          isChange={Boolean(plan)}
          earliest={current ? today : undefined}
          onReview={(newPlan, form) => setOpen({ form, plan: newPlan })}
          onCancel={close}
        />
      )}
      {open?.plan && (
        <PlanReview
          targets={planTargets(open.plan)}
          current={current && open.plan.from > today ? current : undefined}
          confirmLabel={TEXT.save}
          backLabel={TEXT.back}
          onConfirm={() => save((latest) => withPlan(latest.targets, open.plan, today))}
          onBack={() => setOpen({ form: open.form })}
        />
      )}
      {plan && !open && <TargetActual units={units} today={today} onLog={onLog} onDay={onDay} />}
      <Emergency />
      {isDeleting && (
        <Dialog
          show
          title={TEXT.deleteTitle}
          instruction={TEXT.deleteText}
          confirmLabel={TEXT.deleteConfirm}
          onConfirm={() => {
            onPlan(() => ({ plan: null, targets: [] }))
            setIsDeleting(false)
          }}
          onCancel={() => setIsDeleting(false)}
        />
      )}
    </>
  )
}

Agree.propTypes = { onAgree: PropTypes.func.isRequired }

PlanSummary.propTypes = {
  units: PropTypes.object.isRequired,
  today: PropTypes.string.isRequired,
  onPause: PropTypes.func.isRequired,
  onResume: PropTypes.func.isRequired,
  onChange: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
}

TaperPlan.propTypes = {
  units: PropTypes.object.isRequired,
  today: PropTypes.string.isRequired,
  onAgree: PropTypes.func.isRequired,
  onPlan: PropTypes.func.isRequired,
  onLog: PropTypes.func.isRequired,
  onDay: PropTypes.func.isRequired,
}

export default TaperPlan
