import { useRef } from 'react'
import PropTypes from 'prop-types'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import Logo from '@ui/logo/Logo'
import './unlockSplash.scss'

gsap.registerPlugin(useGSAP)

/**
 * The Ummi logo, for about two seconds after unlocking. The screen underneath is already loading. A tap skips it.
 * Only render this once the passcode has been accepted: before that, nothing may say what the app is.
 */
const UnlockSplash = ({ onDone }) => {
  const ref = useRef(null)

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.delayedCall(0.8, onDone)
        return
      }
      // The same movement as the logo at the top of the home screen.
      gsap
        .timeline({ defaults: { duration: 0.3, ease: 'elastic.inOut' }, onComplete: onDone })
        .from('.ummi-logo', { autoAlpha: 0, scale: 0.9, duration: 0.5, ease: 'power3.out' })
        .to('.ummi-logo-img', { rotation: 35 })
        .to('.ummi-logo-img', { rotation: -15 })
        .to('.ummi-logo-img', { rotation: 0 })
        .to(ref.current, { autoAlpha: 0, duration: 0.35, ease: 'power2.in' }, '+=0.15')
    },
    { scope: ref },
  )

  return (
    <div className='unlock-splash' ref={ref} aria-hidden='true' onClick={onDone}>
      <Logo />
    </div>
  )
}

UnlockSplash.propTypes = { onDone: PropTypes.func.isRequired }

export default UnlockSplash
