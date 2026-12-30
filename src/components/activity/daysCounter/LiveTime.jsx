import { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { elapsedSince } from './elapsed'

const Time = ({ value, label }) => (
  <div className='days-counter__stat-time'>
    <span className='value'>{value.toLocaleString()}</span>
    <span className='label'>{label}</span>
  </div>
)

Time.propTypes = { value: PropTypes.number.isRequired, label: PropTypes.string.isRequired }

/**
 * Days, hours, minutes and seconds since `start`, each as its own total. It redraws only itself, and only the
 * counter on screen ticks. The timer role tells screen readers not to read out every change.
 */
const LiveTime = ({ start, ticking }) => {
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    if (!start || !ticking) return undefined
    let timer
    // Waiting for the next whole second, instead of 1000ms each time, means no second is ever skipped.
    const tick = () => {
      const time = Date.now()
      setNow(time)
      timer = setTimeout(tick, 1000 - (((time - new Date(start).getTime()) % 1000) + 1000) % 1000)
    }
    timer = setTimeout(tick, 0)
    return () => clearTimeout(timer)
  }, [start, ticking])

  const time = elapsedSince(start, now)

  return (
    <div className='days-counter__values' role='timer'>
      <div className='days-counter__stat days-counter__stat-days'>
        <span className='value'>{(time?.days ?? 1).toLocaleString()}</span>
        <span className='label days'>days</span>
      </div>
      <div className='days-counter__stat days-counter__stat-hours-mins'>
        <Time value={time?.hours ?? 0} label='hrs' />
        <Time value={time?.minutes ?? 0} label='mins' />
        <Time value={time?.seconds ?? 0} label='secs' />
      </div>
    </div>
  )
}

LiveTime.propTypes = {
  start: PropTypes.string,
  ticking: PropTypes.bool.isRequired,
}

export default LiveTime
