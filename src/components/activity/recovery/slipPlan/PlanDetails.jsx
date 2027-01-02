import PropTypes from 'prop-types'
import usePrivateStore from '@store/usePrivateStore'
import { RECOVERY_STRINGS } from '@data/dataRecovery'
import { PLAN_FIELDS } from './fields'

const TEXT = RECOVERY_STRINGS.slip

/** What the person wrote, and the people they saved in SOS. */
const PlanDetails = ({ plan }) => {
  const contacts = usePrivateStore((s) => s.sosContacts)
  return (
    <div className='slip__plan'>
      {contacts.length > 0 && (
        <div>
          <h3>{TEXT.contacts}</h3>
          <div className='slip__contacts'>
            {contacts.map(({ id, name, phone }) => (
              <a key={id} href={`tel:${phone.replace(/[^\d+*#]/g, '')}`}>
                {TEXT.call(name)}
              </a>
            ))}
          </div>
        </div>
      )}
      {PLAN_FIELDS.filter((field) => plan[field].trim()).map((field) => (
        <div key={field}>
          <h3>{TEXT.fields[field].label}</h3>
          <p className='recovery__written'>{plan[field]}</p>
        </div>
      ))}
    </div>
  )
}

PlanDetails.propTypes = { plan: PropTypes.object.isRequired }

export default PlanDetails
