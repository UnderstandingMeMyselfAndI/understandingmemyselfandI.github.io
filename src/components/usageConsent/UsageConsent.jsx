import useAppStore from '@store/useAppStore'
import { strings } from '@data/config'
import './usageConsent.scss'

/** Asks everyone, wherever they are, before anything is counted. The answer can be changed in Settings. */
const UsageConsent = () => {
  const setUsageConsent = useAppStore((s) => s.setUsageConsent)
  const text = strings.usageConsent

  return (
    <div className='usage-consent' role='dialog' aria-modal='true' aria-labelledby='usage-consent-title'>
      <div className='usage-consent__card'>
        <h2 className='usage-consent__title' id='usage-consent-title'>
          {text.title}
        </h2>
        <p>{text.summary}</p>
        <details className='usage-consent__details'>
          <summary>{text.detailsTitle}</summary>
          <ul>
            {text.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        </details>
        <p>{text.change}</p>
        {/* Saying no must be as easy as saying yes, so the two look the same. */}
        <div className='usage-consent__actions'>
          <button className='btn' onClick={() => setUsageConsent(false)}>
            {text.refuse}
          </button>
          <button className='btn' onClick={() => setUsageConsent(true)}>
            {text.agree}
          </button>
        </div>
      </div>
    </div>
  )
}

export default UsageConsent
