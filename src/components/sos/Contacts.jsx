import { useState } from "react"
import usePrivateStore from "@store/usePrivateStore"
import { strings } from "@data/config"

const text = strings.sos.contacts
const EMPTY = { id: null, name: "", phone: "" }

const dialable = (phone) => phone.replace(/[^\d+*#]/g, "")
const isValid = ({ name, phone }) => name.trim() !== "" && dialable(phone).length >= 3

const Contacts = () => {
  const contacts = usePrivateStore((s) => s.sosContacts)
  const saveContact = usePrivateStore((s) => s.saveSosContact)
  const removeContact = usePrivateStore((s) => s.removeSosContact)
  const [draft, setDraft] = useState(null)
  const [showError, setShowError] = useState(false)

  const edit = (contact) => {
    setShowError(false)
    setDraft(contact)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!isValid(draft)) {
      setShowError(true)
      return
    }
    saveContact({ id: draft.id ?? crypto.randomUUID(), name: draft.name.trim(), phone: draft.phone.trim() })
    setDraft(null)
  }

  const handleRemove = () => {
    removeContact(draft.id)
    setDraft(null)
  }

  return (
    <section className='sos__section' aria-labelledby='sos-contacts'>
      <h2 id='sos-contacts'>{text.title}</h2>

      {contacts.length === 0 && !draft && <p className='sos__hint'>{text.empty}</p>}

      <ul className='sos__contacts'>
        {contacts.map((contact) => (
          <li key={contact.id} className='sos__contact'>
            <button
              type='button'
              className='sos__contact-name'
              onClick={() => edit(contact)}
              aria-label={`${text.edit} ${contact.name}`}>
              <strong>{contact.name}</strong>
              <span>{text.edit}</span>
            </button>
            <a href={`tel:${dialable(contact.phone)}`} aria-label={`${text.call} ${contact.name}`}>
              {text.call}
            </a>
            <a href={`sms:${dialable(contact.phone)}`} aria-label={`${text.message} ${contact.name}`}>
              {text.message}
            </a>
          </li>
        ))}
      </ul>

      {draft ? (
        <form className='sos__form' onSubmit={handleSubmit} noValidate>
          <label>
            {text.name}
            <input
              type='text'
              autoComplete='off'
              maxLength={60}
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
          </label>
          <label>
            {text.phone}
            <input
              type='tel'
              autoComplete='off'
              maxLength={30}
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
            />
          </label>
          <p className='sos__hint'>{text.private}</p>
          {showError && (
            <p className='sos__error' role='alert'>
              {text.error}
            </p>
          )}
          <div className='sos__actions'>
            <button type='submit' className='sos__btn sos__btn--main'>
              {text.save}
            </button>
            <button type='button' className='sos__btn' onClick={() => setDraft(null)}>
              {text.cancel}
            </button>
            {draft.id && (
              <button type='button' className='sos__btn' onClick={handleRemove}>
                {text.remove}
              </button>
            )}
          </div>
        </form>
      ) : (
        <button type='button' className='sos__btn' onClick={() => edit(EMPTY)}>
          {text.add}
        </button>
      )}
    </section>
  )
}

export default Contacts
