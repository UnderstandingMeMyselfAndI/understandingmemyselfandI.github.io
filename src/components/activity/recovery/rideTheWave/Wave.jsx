import PropTypes from 'prop-types'

const WIDTH = 320
const HEIGHT = 200

// A single swell: it rises, peaks a little before the middle and eases off.
const heightAt = (t) => Math.exp(-(((t - 0.45) / 0.2) ** 2))
const point = (t) => [t * WIDTH, 160 - heightAt(t) * 115]
const SWELL = Array.from({ length: 65 }, (_, i) => point(i / 64).map((n) => n.toFixed(1)).join(' ')).join(' L')

/** Shows how far through the ride someone is, as a surfer's dot on a wave. */
const Wave = ({ progress }) => {
  const [x, y] = point(0.04 + progress * 0.92)
  return (
    <svg className='wave' viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden='true'>
      <path className='wave__back' d={`M${SWELL} L${WIDTH} ${HEIGHT} L0 ${HEIGHT}Z`} />
      <path className='wave__line' d={`M${SWELL}`} />
      <g className='wave__dot' style={{ transform: `translate(${x}px, ${y - 9}px)` }}>
        <circle className='wave__ring' r='9' />
        <circle r='9' />
      </g>
    </svg>
  )
}

Wave.propTypes = { progress: PropTypes.number.isRequired }

export default Wave
