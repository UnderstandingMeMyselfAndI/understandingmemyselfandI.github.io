import { useState } from 'react'
import PropTypes from 'prop-types'
import { RECOVERY_STRINGS } from '@data/dataRecovery'
import TextField from '../TextField'

const TEXT = RECOVERY_STRINGS.future
const FIRST_STEPS = 3
const MAX_STEPS = 10

const blankStep = () => ({ id: crypto.randomUUID(), text: '', done: false })
const withBlanks = (steps) => [
  ...steps,
  ...Array.from({ length: Math.max(0, FIRST_STEPS - steps.length) }, blankStep),
]

const TargetForm = ({ initial, isNew, onSave, onCancel }) => {
  const [target, setTarget] = useState(() => ({ ...initial, steps: withBlanks(initial.steps) }))
  const [showError, setShowError] = useState(false)
  const set = (field) => (value) => setTarget((current) => ({ ...current, [field]: value }))

  const setStep = (id, text) =>
    setTarget((current) => ({
      ...current,
      steps: current.steps.map((step) => (step.id === id ? { ...step, text } : step)),
    }))

  const handleSubmit = (event) => {
    event.preventDefault()
    if (target.title.trim()) onSave({ ...target, steps: target.steps.filter(({ text }) => text.trim()) })
    else setShowError(true)
  }

  return (
    <form className='recovery__form' onSubmit={handleSubmit}>
      <h2>{isNew ? TEXT.newTitle : TEXT.editTitle}</h2>
      <TextField
        label={TEXT.title}
        hint={TEXT.titleHint}
        rows={1}
        maxLength={120}
        value={target.title}
        onChange={set('title')}
      />
      <TextField
        label={TEXT.picture}
        hint={TEXT.pictureHint}
        rows={4}
        value={target.picture}
        onChange={set('picture')}
      />
      <div className='recovery__field'>
        <label htmlFor='future-by'>{TEXT.by}</label>
        <input type='date' id='future-by' value={target.by} onChange={(event) => set('by')(event.target.value)} />
      </div>
      <fieldset className='future__writing'>
        <legend>{TEXT.steps}</legend>
        <p>{TEXT.stepsHint}</p>
        {target.steps.map(({ id, text }, i) => (
          <TextField
            key={id}
            label={TEXT.step(i + 1)}
            rows={1}
            maxLength={200}
            value={text}
            onChange={(value) => setStep(id, value)}
          />
        ))}
        {target.steps.length < MAX_STEPS && (
          <button
            type='button'
            className='recovery__button'
            onClick={() => setTarget((current) => ({ ...current, steps: [...current.steps, blankStep()] }))}>
            {TEXT.addStep}
          </button>
        )}
      </fieldset>
      <TextField
        label={TEXT.obstacle}
        hint={TEXT.obstacleHint}
        rows={2}
        value={target.obstacle}
        onChange={set('obstacle')}
      />
      <TextField
        label={TEXT.response}
        hint={TEXT.responseHint}
        rows={2}
        value={target.response}
        onChange={set('response')}
      />
      {showError && <p role='alert'>{TEXT.invalid}</p>}
      <button type='submit' className='recovery__button recovery__button--main'>
        {RECOVERY_STRINGS.save}
      </button>
      <button type='button' className='recovery__button' onClick={onCancel}>
        {RECOVERY_STRINGS.cancel}
      </button>
    </form>
  )
}

TargetForm.propTypes = {
  initial: PropTypes.object.isRequired,
  isNew: PropTypes.bool.isRequired,
  onSave: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
}

export default TargetForm
