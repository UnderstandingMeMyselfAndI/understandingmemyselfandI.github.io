import { useState } from 'react'
import PropTypes from 'prop-types'
import IconCautionTriangle from '@icons/IconCautionTriangle'
import HelpLinks from '@components/sos/HelpLinks'
import Dialog from '@ui/dialog/Dialog'
import TargetActual from './TargetActual'
import { UNITS_STRINGS } from '@data/dataUnits'
import { URGENT_LINKS } from '@data/helpLinks'
import { inWords, plainDate, readNumber, sortTargets, targetOn } from './units'

const TEXT = UNITS_STRINGS.plan
const MAX_UNITS = 1000
// Every field starts empty: Ummi must not suggest an amount, a date or how often to cut down.
const BLANK = { units: '', per: '', from: '' }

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

const TargetForm = ({ target, taken, onSave, onCancel }) => {
  const [form, setForm] = useState(target ? { ...target, units: String(target.units) } : BLANK)
  const [error, setError] = useState(null)
  const handleChange = ({ target: field }) => setForm((current) => ({ ...current, [field.name]: field.value }))

  const handleSubmit = (event) => {
    event.preventDefault()
    const units = readNumber(form.units)
    if (units === null || units > MAX_UNITS || !form.per || !form.from) return setError(TEXT.invalid)
    if (taken.includes(form.from)) return setError(TEXT.taken)
    onSave({ id: target?.id ?? crypto.randomUUID(), units, per: form.per, from: form.from })
  }

  return (
    <form className='units__card units__form' onSubmit={handleSubmit} noValidate>
      <h3>{target ? TEXT.edit : TEXT.add}</h3>
      <p className='units__reminder'>{TEXT.reminder}</p>
      <label>
        {TEXT.amount[form.per]}
        <input type='text' name='units' inputMode='decimal' autoComplete='off' value={form.units} onChange={handleChange} />
      </label>
      <fieldset>
        <legend>{TEXT.per}</legend>
        {[
          ['day', TEXT.perDay],
          ['week', TEXT.perWeek],
        ].map(([value, label]) => (
          <label key={value}>
            <input type='radio' name='per' value={value} checked={form.per === value} onChange={handleChange} />
            {label}
          </label>
        ))}
      </fieldset>
      <label>
        {TEXT.from}
        <input type='date' name='from' value={form.from} onChange={handleChange} />
      </label>
      {error && <p role='alert'>{error}</p>}
      <div className='units__form-row'>
        <button type='submit' className='units__button units__button--main'>
          {TEXT.save}
        </button>
        <button type='button' className='units__button' onClick={onCancel}>
          {TEXT.cancel}
        </button>
      </div>
    </form>
  )
}

const TaperPlan = ({ units, today, onAgree, onTargets, onLog, onDay }) => {
  const [editing, setEditing] = useState(null) // a target's id, or 'new'
  const [deleting, setDeleting] = useState(null)

  if (!units.warningAgreedAt) {
    return (
      <>
        <Warning />
        <Agree onAgree={onAgree} />
        <Emergency />
      </>
    )
  }

  const targets = sortTargets(units.targets)
  const current = targetOn(targets, today)

  const save = (saved) => {
    onTargets((all) => [...all.filter(({ id }) => id !== saved.id), saved])
    setEditing(null)
  }

  const form = (target) => (
    <TargetForm
      key={editing}
      target={target}
      taken={targets.filter(({ id }) => id !== target?.id).map(({ from }) => from)}
      onSave={save}
      onCancel={() => setEditing(null)}
    />
  )

  return (
    <>
      <Warning />
      <h2 className='units__list-title'>{TEXT.targets}</h2>
      {targets.length === 0 && editing !== 'new' && <p>{TEXT.empty}</p>}
      {targets.length > 0 && (
        <ol className='units__targets'>
          {targets.map((target) => {
            const date = plainDate(target.from)
            if (editing === target.id) return <li key={target.id}>{form(target)}</li>
            return (
              <li key={target.id} className={'units__card' + (target === current ? ' is-current' : '')}>
                <div>
                  <strong>
                    {inWords(target.units)} {target.per === 'week' ? TEXT.eachWeek : TEXT.eachDay}
                  </strong>
                  <span className='units__quiet'>
                    {TEXT.fromDate(date)}
                    {target === current && <b className='units__now'>{TEXT.now}</b>}
                  </span>
                </div>
                <button
                  type='button'
                  className='units__button'
                  aria-label={TEXT.editLabel(date)}
                  onClick={() => setEditing(target.id)}>
                  Edit
                </button>
                <button
                  type='button'
                  className='units__button'
                  aria-label={TEXT.deleteLabel(date)}
                  onClick={() => setDeleting(target.id)}>
                  Delete
                </button>
              </li>
            )
          })}
        </ol>
      )}
      {editing === 'new' ? (
        form()
      ) : (
        <button type='button' className='units__button units__button--main' onClick={() => setEditing('new')}>
          {TEXT.add}
        </button>
      )}
      {targets.length > 0 && <p className='units__quiet'>{TEXT.until}</p>}
      {targets.length > 0 && <TargetActual units={units} today={today} onLog={onLog} onDay={onDay} />}
      <Emergency />
      {deleting && (
        <Dialog
          show
          title={TEXT.deleteTitle}
          instruction={TEXT.deleteText}
          confirmLabel={TEXT.deleteConfirm}
          onConfirm={() => {
            onTargets((all) => all.filter(({ id }) => id !== deleting))
            setDeleting(null)
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  )
}

Agree.propTypes = { onAgree: PropTypes.func.isRequired }

TargetForm.propTypes = {
  target: PropTypes.object,
  taken: PropTypes.arrayOf(PropTypes.string).isRequired,
  onSave: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
}

TaperPlan.propTypes = {
  units: PropTypes.object.isRequired,
  today: PropTypes.string.isRequired,
  onAgree: PropTypes.func.isRequired,
  onTargets: PropTypes.func.isRequired,
  onLog: PropTypes.func.isRequired,
  onDay: PropTypes.func.isRequired,
}

export default TaperPlan
