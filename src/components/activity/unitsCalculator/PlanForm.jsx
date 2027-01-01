import { useState } from 'react'
import PropTypes from 'prop-types'
import { UNITS_STRINGS } from '@data/dataUnits'
import { BLANK_PLAN, readPlan } from './taper'

const TEXT = UNITS_STRINGS.plan

const Choice = ({ legend, name, options, value, onChange }) => (
  <fieldset>
    <legend>{legend}</legend>
    {options.map(([option, label]) => (
      <label key={option}>
        <input type='radio' name={name} value={option} checked={value === option} onChange={onChange} />
        {label}
      </label>
    ))}
  </fieldset>
)

/** What the targets are worked out from. Every field starts empty, unless the person filled it in before. */
const PlanForm = ({ initial = BLANK_PLAN, isChange, earliest, onReview, onCancel }) => {
  const [form, setForm] = useState(initial)
  const [error, setError] = useState(null)
  const handleChange = ({ target }) => setForm((current) => ({ ...current, [target.name]: target.value }))

  const handleSubmit = (event) => {
    event.preventDefault()
    const { plan, error: problem } = readPlan(form, earliest)
    if (problem) setError(TEXT.errors[problem])
    else onReview(plan, form)
  }

  const number = (name, label, inputMode = 'decimal') => (
    <label>
      {label}
      <input
        type='text'
        name={name}
        inputMode={inputMode}
        autoComplete='off'
        value={form[name]}
        onChange={handleChange}
      />
    </label>
  )

  return (
    <form className='units__card units__form' onSubmit={handleSubmit} noValidate>
      <h2>{isChange ? TEXT.change : TEXT.create}</h2>
      <p className='units__reminder'>{TEXT.reminder}</p>
      <Choice
        legend={TEXT.per}
        name='per'
        options={[
          ['day', TEXT.perDay],
          ['week', TEXT.perWeek],
        ]}
        value={form.per}
        onChange={handleChange}
      />
      {number('amount', TEXT.amount[form.per])}
      {number('reduceBy', TEXT.reduceBy)}
      {number('every', form.per === 'week' ? TEXT.everyWeeks : TEXT.every, 'numeric')}
      {form.per !== 'week' && (
        <Choice
          legend={TEXT.unit}
          name='unit'
          options={[
            ['day', TEXT.days],
            ['week', TEXT.weeks],
          ]}
          value={form.unit}
          onChange={handleChange}
        />
      )}
      {number('goal', TEXT.goal)}
      <p className='units__quiet'>{TEXT.goalHint}</p>
      <label>
        {TEXT.from}
        <input type='date' name='from' min={earliest} value={form.from} onChange={handleChange} />
      </label>
      {error && <p role='alert'>{error}</p>}
      <div className='units__form-row'>
        <button type='submit' className='units__button units__button--main'>
          {TEXT.review}
        </button>
        <button type='button' className='units__button' onClick={onCancel}>
          {TEXT.cancel}
        </button>
      </div>
    </form>
  )
}

Choice.propTypes = {
  legend: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  options: PropTypes.array.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
}

PlanForm.propTypes = {
  initial: PropTypes.object,
  isChange: PropTypes.bool,
  earliest: PropTypes.string,
  onReview: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
}

export default PlanForm
