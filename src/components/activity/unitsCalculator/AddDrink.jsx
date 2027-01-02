import { useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import IconCloseSmallBold from '@icons/IconCloseSmallBold'
import { DRINK_PRESETS, UNITS_STRINGS } from '@data/dataUnits'
import { inWords, readNumber, unitsIn } from './units'

const TEXT = UNITS_STRINGS.add
const MAX_COUNT = 99
const MAX_VOLUME = 10_000
const MAX_SAVED = 20

const DrinkButton = ({ drink, onAdd }) => (
  <button type='button' className='units__measure' onClick={() => onAdd(drink)}>
    <strong>{drink.label}</strong>
    <span>
      {drink.volume} ml, {drink.abv}%
    </span>
    <span>{inWords(unitsIn(drink))}</span>
  </button>
)

const AddDrink = ({ custom, onAdd, onRemember, onForget, onClose }) => {
  const [count, setCount] = useState(1)
  const [form, setForm] = useState({ label: '', volume: '', abv: '' })
  const [invalid, setInvalid] = useState(false)
  const heading = useRef(null)

  useEffect(() => heading.current?.focus(), [])

  const volume = readNumber(form.volume)
  const abv = readNumber(form.abv)
  const valid = volume > 0 && volume <= MAX_VOLUME && abv > 0 && abv <= 100

  const add = ({ label, type, volume, abv }) => onAdd({ label, type, volume, abv }, count)
  const handleChange = ({ target }) => setForm((current) => ({ ...current, [target.name]: target.value }))

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!valid) return setInvalid(true)
    const label = form.label.trim()
    const drink = { label: label || TEXT.unnamed, type: 'custom', volume, abv }
    const known = custom.some((other) => other.label === label && other.volume === volume && other.abv === abv)
    if (onRemember && label && !known && custom.length < MAX_SAVED) onRemember({ ...drink, id: crypto.randomUUID() })
    add(drink)
  }

  return (
    <div className='units__add'>
      <div className='units__add-bar'>
        <h2 ref={heading} tabIndex={-1}>
          {TEXT.title}
        </h2>
        <button type='button' className='units__button' onClick={onClose}>
          {TEXT.close}
        </button>
      </div>

      <div className='units__how-many'>
        <span id='units-how-many'>{TEXT.count}</span>
        <div className='units__count' role='group' aria-labelledby='units-how-many'>
          <button type='button' aria-label='Less' disabled={count <= 1} onClick={() => setCount(count - 1)}>
            -
          </button>
          <span aria-live='polite'>{count}</span>
          <button type='button' aria-label='More' disabled={count >= MAX_COUNT} onClick={() => setCount(count + 1)}>
            +
          </button>
        </div>
      </div>

      {custom.length > 0 && (
        <section>
          <h3>{TEXT.yours}</h3>
          <ul className='units__measures'>
            {custom.map((drink) => (
              <li key={drink.id}>
                <DrinkButton drink={drink} onAdd={add} />
                <button
                  type='button'
                  className='units__forget'
                  aria-label={TEXT.forget(drink.label)}
                  onClick={() => onForget(drink)}>
                  <IconCloseSmallBold />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {DRINK_PRESETS.map((group) => (
        <section key={group.type}>
          <h3>{group.label}</h3>
          <ul className='units__measures'>
            {group.drinks.map((drink) => (
              <li key={drink.label}>
                <DrinkButton drink={{ ...drink, type: group.type }} onAdd={add} />
              </li>
            ))}
          </ul>
        </section>
      ))}

      <form className='units__card units__form' onSubmit={handleSubmit} noValidate>
        <h3>{TEXT.custom}</h3>
        <label>
          {TEXT.name}
          <input type='text' name='label' maxLength={30} autoComplete='off' value={form.label} onChange={handleChange} />
        </label>
        <div className='units__form-row'>
          <label>
            {TEXT.volume}
            <input type='text' name='volume' inputMode='decimal' autoComplete='off' value={form.volume} onChange={handleChange} />
          </label>
          <label>
            {TEXT.abv}
            <input type='text' name='abv' inputMode='decimal' autoComplete='off' value={form.abv} onChange={handleChange} />
          </label>
        </div>
        {valid && <p aria-live='polite'>{inWords(unitsIn({ volume, abv, count }))}</p>}
        {invalid && !valid && <p role='alert'>{TEXT.invalid}</p>}
        <button type='submit' className='units__button units__button--main'>
          {TEXT.submit}
        </button>
      </form>
    </div>
  )
}

const drinkShape = PropTypes.shape({ label: PropTypes.string, volume: PropTypes.number, abv: PropTypes.number })

DrinkButton.propTypes = { drink: drinkShape.isRequired, onAdd: PropTypes.func.isRequired }

AddDrink.propTypes = {
  custom: PropTypes.arrayOf(drinkShape).isRequired,
  onAdd: PropTypes.func.isRequired,
  onRemember: PropTypes.func, // left out in the calculator, which keeps nothing,
  onForget: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
}

export default AddDrink
