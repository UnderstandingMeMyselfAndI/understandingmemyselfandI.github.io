// The rules of Puzzle Break, with no screen in them. Shapes made of hexagons are fitted into a hexagon.
// Keep it this way: falling blocks, or shapes made of four squares, belong to Tetris, which is trademarked.
//
// A cell is [q, r] in axial coordinates. A piece is
// { id, home: cells on the board, cells: the shape as it is turned now, at: where its [0, 0] is, or null }.

export const LEVELS = {
  easy: { radius: 2, sizes: [4, 4, 4, 4, 3], turns: false },
  medium: { radius: 2, sizes: [4, 4, 4, 4, 3], turns: true },
  hard: { radius: 3, sizes: [5, 5, 5, 5, 5, 4, 4, 4], turns: true },
}

const NEXT_TO = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]]

const keyOf = ([q, r]) => `${q},${r}`
const add = ([q, r], [dq, dr]) => [q + dq, r + dr]
const minus = ([q, r], [dq, dr]) => [q - dq, r - dr]
const pick = (list, random) => list[Math.floor(random() * list.length)]

/** Middle of a cell on screen, when a hexagon's side is 1. */
export const middleOf = ([q, r]) => [Math.sqrt(3) * (q + r / 2), 1.5 * r]
const CORNERS = [0, 1, 2, 3, 4, 5].map((i) => [Math.sin((i * Math.PI) / 3), Math.cos((i * Math.PI) / 3)])

/** Its corners, as an SVG polygon's points. */
export const hexagon = (cell, size = 0.9) => {
  const [x, y] = middleOf(cell)
  return CORNERS.map(([dx, dy]) => `${x + dx * size},${y + dy * size}`).join(' ')
}

const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])

/** Every cell of the board, row by row. */
export function boardCells(radius) {
  const cells = []
  for (let r = -radius; r <= radius; r++) {
    for (let q = Math.max(-radius, -radius - r); q <= Math.min(radius, radius - r); q++) cells.push([q, r])
  }
  return cells
}

/** A sixth of a turn. */
export const turned = (cells) => cells.map(([q, r]) => [0 - r, q + r])

export const cellsOnBoard = ({ cells, at }) => (at ? cells.map((cell) => add(cell, at)) : [])

/** Cuts the board into connected shapes of the given sizes, or returns null if this try did not work out. */
function cut(radius, sizes, random) {
  const free = new Map(boardCells(radius).map((cell) => [keyOf(cell), cell]))
  const freeNextTo = (cell) => NEXT_TO.map((step) => free.get(keyOf(add(cell, step)))).filter(Boolean)
  // Taking the tightest cells first leaves fewer stranded ones.
  const tightest = (cells) => {
    const least = Math.min(...cells.map((cell) => freeNextTo(cell).length))
    return pick(cells.filter((cell) => freeNextTo(cell).length === least), random)
  }
  const shapes = []
  for (const size of sizes) {
    const shape = []
    while (shape.length < size) {
      const choices = shape.length ? shape.flatMap(freeNextTo) : [...free.values()]
      if (!choices.length) return null
      const cell = shape.length ? pick([tightest(choices), pick(choices, random)], random) : tightest(choices)
      free.delete(keyOf(cell))
      shape.push(cell)
    }
    shapes.push(shape)
  }
  return shapes
}

const shapeAtHome = (home) => home.map((cell) => minus(cell, home[0]))

export function makePuzzle(level, random = Math.random) {
  const { radius, sizes, turns } = LEVELS[level]
  let shapes = null
  while (!shapes) shapes = cut(radius, sizes, random)
  return shapes
    .map((home) => {
      let cells = shapeAtHome(home)
      const times = turns ? Math.floor(random() * 6) : 0
      for (let i = 0; i < times; i++) cells = turned(cells)
      return { id: 0, order: random(), home, cells, at: null }
    })
    .sort((a, b) => a.order - b.order)
    .map(({ home, cells, at }, i) => ({ id: i + 1, home, cells, at }))
}

/** The places where a piece fits now, with other pieces in the way but not itself. */
function placesFor(pieces, piece, radius) {
  const free = new Set(boardCells(radius).map(keyOf))
  for (const other of pieces) if (other.id !== piece.id) for (const cell of cellsOnBoard(other)) free.delete(keyOf(cell))
  return boardCells(radius).filter((at) => piece.cells.every((cell) => free.has(keyOf(add(cell, at)))))
  // Every shape contains [0, 0], so its place is always a cell of the board.
}

const nearest = (places, far) => places.reduce((best, at) => (best && far(best) <= far(at) ? best : at), null)

/** Where a piece fits over a tapped cell, as centrally as it can, or null. */
export function placeOver(pieces, piece, cell, radius) {
  const places = placesFor(pieces, piece, radius).filter((at) =>
    piece.cells.some((part) => keyOf(add(part, at)) === keyOf(cell)),
  )
  const middle = (at) => {
    const spots = piece.cells.map((part) => middleOf(add(part, at)))
    return [0, 1].map((axis) => spots.reduce((sum, spot) => sum + spot[axis], 0) / spots.length)
  }
  return nearest(places, (at) => distance(middle(at), middleOf(cell)))
}

/** Where a piece fits when its [0, 0] is dropped at this point, or null if nowhere close. */
export function placeNear(pieces, piece, point, radius) {
  const far = (at) => distance(middleOf(at), point)
  return nearest(placesFor(pieces, piece, radius).filter((at) => far(at) < 1.5), far)
}

export const withPiece = (pieces, id, change) =>
  pieces.map((piece) => (piece.id === id ? { ...piece, ...change } : piece))

export const isSolved = (pieces) => pieces.every(({ at }) => at)

/** Puts one piece where it was cut from, and takes off any that are in its way. */
export function placeOne(pieces) {
  const piece = pieces.find(({ at }) => !at)
  if (!piece) return pieces
  const home = new Set(piece.home.map(keyOf))
  return withPiece(
    pieces.map((other) => (cellsOnBoard(other).some((cell) => home.has(keyOf(cell))) ? { ...other, at: null } : other)),
    piece.id,
    { cells: shapeAtHome(piece.home), at: piece.home[0] },
  )
}
