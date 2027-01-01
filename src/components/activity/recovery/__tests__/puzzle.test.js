import { describe, expect, it } from 'vitest'
import {
  LEVELS,
  boardCells,
  cellsOnBoard,
  isSolved,
  makePuzzle,
  middleOf,
  placeNear,
  placeOne,
  placeOver,
  turned,
  withPiece,
} from '../puzzleBreak/puzzle'

const text = (cells) => cells.map(String).sort()

/** The same numbers every time. */
function seeded(seed) {
  let state = seed
  return () => (state = (state * 16807) % 2147483647) / 2147483647
}

describe.each(Object.keys(LEVELS))('%s', (level) => {
  const { radius, sizes, turns } = LEVELS[level]

  it('always cuts the whole board into shapes that fit back together', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const pieces = makePuzzle(level, seeded(seed))
      expect(pieces.map(({ id }) => id)).toEqual(sizes.map((_, i) => i + 1))
      expect(text(pieces.flatMap(({ home }) => home))).toEqual(text(boardCells(radius)))
    }
  })

  it('can always be finished by asking for help, even from a bad start', () => {
    for (let seed = 1; seed <= 20; seed++) {
      let pieces = makePuzzle(level, seeded(seed))
      const at = placeOver(pieces, pieces[0], [0, 0], radius)
      pieces = withPiece(pieces, 1, { at })
      for (let i = 0; i < sizes.length && !isSolved(pieces); i++) pieces = placeOne(pieces)
      expect(isSolved(pieces)).toBe(true)
      expect(text(pieces.flatMap(cellsOnBoard))).toEqual(text(boardCells(radius)))
    }
  })

  it(`${turns ? 'turns some' : 'turns no'} shapes at the start`, () => {
    const pieces = makePuzzle(level, seeded(5))
    const atHome = pieces.filter(({ home, cells }) => cells.every(([q, r], i) => q + home[0][0] === home[i][0] && r + home[0][1] === home[i][1]))
    expect(atHome.length === pieces.length).toBe(!turns)
  })
})

it('comes back to the same shape after six turns', () => {
  const shape = [[0, 0], [1, 0], [1, 1]]
  let cells = shape
  for (let i = 0; i < 6; i++) cells = turned(cells)
  expect(text(cells)).toEqual(text(shape))
})

it('only places shapes where there is room', () => {
  const line = { id: 1, cells: [[0, 0], [1, 0], [2, 0]], at: null }
  const other = { id: 2, cells: [[0, 0]], at: [0, 0] }
  // The middle row is five long, with its centre taken.
  expect(placeOver([line, other], line, [-2, 0], 2)).toBeNull()
  expect(placeOver([line], line, [0, 0], 2)).toEqual([-1, 0])
  expect(placeNear([line], line, middleOf([-2, 0]), 2)).toEqual([-2, 0])
  expect(placeNear([line], line, [30, 30], 2)).toBeNull()
  // A shape on the board is not in its own way.
  const placed = { ...line, at: [-1, 0] }
  expect(placeNear([placed], placed, middleOf([-2, 0]), 2)).toEqual([-2, 0])
})
