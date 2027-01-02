import PropTypes from "prop-types"
import { cryptoAvailable } from "@utils/crypto"
import { strings } from "@data/config"
import "./securityGate.scss"

/** Refuses to run where data can't be encrypted. The passcode screen is LockScreen. */
export default function SecurityGate({ children }) {
  if (!cryptoAvailable()) {
    return (
      <div className='security-gate security-gate--centered' role='alert'>
        <h2>{strings.unsupported.title}</h2>
        <p>{strings.unsupported.text}</p>
      </div>
    )
  }

  return (
    <div className='security-gate'>
      <div className='security-gate__content'>{children}</div>
    </div>
  )
}

SecurityGate.propTypes = {
  children: PropTypes.node,
}
