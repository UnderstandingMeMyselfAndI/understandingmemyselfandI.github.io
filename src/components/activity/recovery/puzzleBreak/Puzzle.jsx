import { useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { RECOVERY_STRINGS } from '@data/dataRecovery'
import Shape from './Shape'
import {
  LEVELS,
  boardCells,
  cellsOnBoard,
  hexagon,
  isSolved,
  makePuzzle,
  middleOf,
  placeNear,
  placeOne,
  placeOver,
  turned,
  withPiece,
} from './puzzle'

const TEXT = RECOVERY_STRINGS.puzzle
const TRAY_SCALE = 13 // pixels for a hexagon's side
const DRAG_FROM = 8 // pixels moved, before a tap becomes a drag
const FINGER = 56 // pixels that a shape floats above a finger, so it can be seen

const viewBoxOf = (cells) => {
  const spots = cells.map(middleOf)
  const [xs, ys] = [0, 1].map((axis) => spots.map((spot) => spot[axis]))
  const [left, top] = [Math.min(...xs) - 1, Math.min(...ys) - 1.1]
  return [left, top, Math.max(...xs) + 1 - left, Math.max(...ys) + 1.1 - top]
}

const onKey = (action) => (event) => {
  if (event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  action()
}

/** One puzzle. Shapes can be dragged, or placed with taps or keys. */
const Puzzle = ({ level, onAnother }) => {
  const { radius, turns } = LEVELS[level]
  const [pieces, setPieces] = useState(() => makePuzzle(level))
  const [chosenID, setChosenID] = useState(null)
  const [drag, setDrag] = useState(null) // { id, x, y, scale, at }
  const [missed, setMissed] = useState(false)
  const board = useRef(null)
  const press = useRef(null) // where the pointer went down, and whether it has moved since

  const chosen = pieces.find(({ id }) => id === chosenID)
  const dragged = pieces.find(({ id }) => id === drag?.id)
  const tray = pieces.filter(({ at }) => !at)
  const solved = isSolved(pieces)
  const space = boardCells(radius)
  const viewBox = viewBoxOf(space)

  const put = (id, at) => {
    setPieces((current) => withPiece(current, id, { at }))
    setMissed(false)
    setChosenID(at ? null : id)
  }

  const turn = (id) =>
    setPieces((current) => withPiece(current, id, { cells: turned(current.find((piece) => piece.id === id).cells) }))

  const tapShape = (id) => {
    if (press.current?.moved) return
    setMissed(false)
    if (id === chosenID && turns) turn(id)
    else setChosenID(id)
  }

  const tapSpace = (cell) => {
    if (!chosen) return
    const at = placeOver(pieces, chosen, cell, radius)
    if (at) put(chosen.id, at)
    else setMissed(true)
  }

  // --- Dragging. The dragged shape stays in the page until it is dropped, or touch events would stop.

  const handlers = (piece) => ({
    onPointerDown: (event) => {
      if (!event.isPrimary || event.button > 0) return
      press.current = { id: piece.id, x: event.clientX, y: event.clientY, moved: false }
      event.currentTarget.setPointerCapture(event.pointerId)
    },
    onPointerMove: (event) => {
      const from = press.current
      if (from?.id !== piece.id || !event.currentTarget.hasPointerCapture(event.pointerId)) return
      if (!from.moved && Math.hypot(event.clientX - from.x, event.clientY - from.y) < DRAG_FROM) return
      from.moved = true
      const box = board.current.getBoundingClientRect()
      const scale = box.width / viewBox[2]
      // The middle of the shape follows the pointer.
      const [left, top, width, height] = viewBoxOf(piece.cells)
      const x = event.clientX - (left + width / 2) * scale
      const y = event.clientY - (top + height / 2) * scale - (event.pointerType === 'touch' ? FINGER : 0)
      const point = [(x - box.left) / scale + viewBox[0], (y - box.top) / scale + viewBox[1]]
      setDrag({ id: piece.id, x, y, scale, at: placeNear(pieces, piece, point, radius) })
    },
    onPointerUp: () => {
      if (drag?.id === piece.id) put(piece.id, drag.at)
      setDrag(null)
    },
    onPointerCancel: () => setDrag(null),
  })

  return (
    <div className='puzzle'>
      <p className='puzzle__message' role='status'>
        {solved ? TEXT.solved : missed ? TEXT.noFit : turns ? TEXT.howTurn : TEXT.how}
      </p>
      <svg
        ref={board}
        className='puzzle__board'
        viewBox={viewBox.join(' ')}
        role='group'
        aria-label={TEXT.board}
        style={{ '--wide': radius * 2 + 1 }}>
        {space.map((cell) => {
          const [, r] = cell
          const inRow = space.filter((other) => other[1] === r)
          return (
            <polygon
              key={`${cell}`}
              className='puzzle__space'
              points={hexagon(cell)}
              role='button'
              tabIndex={chosen ? 0 : -1}
              aria-disabled={!chosen}
              aria-label={TEXT.space(r + radius + 1, inRow.indexOf(cell) + 1)}
              onClick={() => tapSpace(cell)}
              onKeyDown={onKey(() => tapSpace(cell))}
            />
          )
        })}
        {drag?.at && (
          <g className='puzzle__landing'>
            <Shape id={dragged.id} cells={cellsOnBoard({ ...dragged, at: drag.at })} />
          </g>
        )}
        {pieces
          .filter(({ at }) => at)
          .map((piece) => (
            <g
              key={piece.id}
              className={`puzzle__placed${drag?.id === piece.id ? ' puzzle__placed--away' : ''}`}
              role='button'
              tabIndex={0}
              aria-label={TEXT.lift(piece.id)}
              onClick={() => !press.current?.moved && put(piece.id, null)}
              onKeyDown={onKey(() => put(piece.id, null))}
              {...handlers(piece)}>
              <Shape id={piece.id} cells={cellsOnBoard(piece)} />
            </g>
          ))}
      </svg>
      {solved ? (
        <button type='button' className='recovery__button recovery__button--main' onClick={onAnother}>
          {TEXT.another}
        </button>
      ) : (
        <>
          <div className='puzzle__tray' role='group' aria-label={TEXT.shapes}>
            {tray.map((piece) => {
              const box = viewBoxOf(piece.cells)
              return (
                <button
                  key={piece.id}
                  type='button'
                  className={drag?.id === piece.id ? 'puzzle__piece puzzle__placed--away' : 'puzzle__piece'}
                  aria-pressed={piece.id === chosenID}
                  aria-label={TEXT.shape(piece.id, piece.cells.length)}
                  onClick={() => tapShape(piece.id)}
                  onKeyDown={() => (press.current = null)}
                  {...handlers(piece)}>
                  <svg viewBox={box.join(' ')} width={box[2] * TRAY_SCALE} height={box[3] * TRAY_SCALE}>
                    <Shape id={piece.id} cells={piece.cells} />
                  </svg>
                </button>
              )
            })}
          </div>
          <div className='recovery__row'>
            {turns && (
              <button type='button' className='recovery__button' disabled={!chosen} onClick={() => turn(chosenID)}>
                {TEXT.turn}
              </button>
            )}
            <button type='button' className='recovery__button' onClick={() => setPieces(placeOne)}>
              {TEXT.hint}
            </button>
            <button
              type='button'
              className='recovery__button'
              disabled={tray.length === pieces.length}
              onClick={() => setPieces(pieces.map((piece) => ({ ...piece, at: null })))}>
              {TEXT.clear}
            </button>
          </div>
        </>
      )}
      {drag && (
        <svg className='puzzle__drag' style={{ left: drag.x, top: drag.y }} aria-hidden='true'>
          <g transform={`scale(${drag.scale})`}>
            <Shape id={dragged.id} cells={dragged.cells} />
          </g>
        </svg>
      )}
    </div>
  )
}

Puzzle.propTypes = { level: PropTypes.oneOf(Object.keys(LEVELS)).isRequired, onAnother: PropTypes.func.isRequired }

export default Puzzle
