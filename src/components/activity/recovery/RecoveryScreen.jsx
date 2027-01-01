import { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import ActivityHeader from '@ui/activityHeader/ActivityHeader'
import { RECOVERY_STRINGS } from '@data/dataRecovery'
import './recovery.scss'

/** The frame that the four recovery tools share. A new `view` starts at the top. */
const RecoveryScreen = ({ id, name, view, status = 'ready', saveFailed = false, onClose, children }) => {
  const scroller = useRef(null)

  useEffect(() => {
    scroller.current.scrollTop = 0
  }, [view])

  return (
    <section className={`activity activity-recovery activity-${name} activity--titled fixed open`}>
      <ActivityHeader id={id} onClose={onClose} />
      <div className='recovery' ref={scroller}>
        {saveFailed && <p role='alert'>{RECOVERY_STRINGS.saveError}</p>}
        {status === 'error' && <p role='alert'>{RECOVERY_STRINGS.loadError}</p>}
        {status === 'ready' && children}
      </div>
    </section>
  )
}

RecoveryScreen.propTypes = {
  id: PropTypes.number.isRequired,
  name: PropTypes.string.isRequired,
  view: PropTypes.string,
  status: PropTypes.string,
  saveFailed: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  children: PropTypes.node,
}

export default RecoveryScreen
