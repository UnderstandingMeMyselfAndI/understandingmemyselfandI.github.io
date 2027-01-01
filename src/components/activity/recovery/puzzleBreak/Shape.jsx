import PropTypes from 'prop-types'
import { hexagon, middleOf } from './puzzle'

/** One piece. Its hexagons are joined up, so shapes can be told apart without seeing their colours. */
const Shape = ({ id, cells }) => {
  const spots = cells.map(middleOf)
  const joins = spots.flatMap((a, i) =>
    spots.slice(i + 1).flatMap((b) => (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.8 ? [[a, b]] : [])),
  )
  return (
    <g className={`puzzle__shape puzzle__shape--${id}`}>
      {joins.map(([a, b]) => (
        <line key={`${a} ${b}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      ))}
      {cells.map((cell) => (
        <polygon key={`${cell}`} points={hexagon(cell)} />
      ))}
    </g>
  )
}

Shape.propTypes = { id: PropTypes.number.isRequired, cells: PropTypes.array.isRequired }

export default Shape
