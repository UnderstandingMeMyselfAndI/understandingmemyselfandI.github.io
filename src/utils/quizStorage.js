// Encrypted storage for quiz scores: one record in ummi-db/settings.
// Older versions kept them as plaintext in localStorage. They are moved here, and the plaintext is deleted
// only after the encrypted copy was read back.

import { ensureKey, isDryRun } from './securityGate'
import { OLD_QUIZ_KEY } from './plaintextData'
import { loadPrivate, savePrivate, savePrivateVerified } from './settingsStorage'

const QUIZ_KEY = 'quiz'
const DAMAGED_KEY = 'quiz.damaged' // old text we could not read, kept as it was

export const EMPTY_QUIZ = {
  playCount: 0, // total number of times the quiz has been completed
  scores: {}, // { easy: bestScore, medium: bestScore, ... }
  history: [], // [{ date, level, score, total, accuracy }]
  optIn: false, // whether the user wants to record scores
}

// One task at a time, so saves land in order and never cross the move.
let queue = Promise.resolve()
function inOrder(task) {
  const run = queue.then(task)
  queue = run.catch(() => {})
  return run
}

function readOldText() {
  if (isDryRun()) return null
  try {
    return localStorage.getItem(OLD_QUIZ_KEY)
  } catch {
    return null
  }
}

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

/** The old quiz, or null if the text cannot be understood. */
function parseOldText(text) {
  try {
    const { state } = JSON.parse(text)
    const quiz = { ...EMPTY_QUIZ, ...state }
    return isObject(state) && isObject(quiz.scores) && Array.isArray(quiz.history) ? quiz : null
  } catch {
    return null
  }
}

function merge(saved, old) {
  if (!saved) return old
  const known = new Set(saved.history.map((game) => JSON.stringify(game)))
  const scores = { ...saved.scores }
  for (const [level, best] of Object.entries(old.scores)) scores[level] = Math.max(scores[level] ?? 0, best)
  return {
    playCount: Math.max(saved.playCount, old.playCount),
    scores,
    history: [...old.history.filter((game) => !known.has(JSON.stringify(game))), ...saved.history],
    optIn: saved.optIn,
  }
}

async function migrate() {
  const text = readOldText()
  if (text === null) return
  await ensureKey() // throws while locked, so the old copy waits for the unlock

  const old = parseOldText(text)
  if (old) {
    await savePrivateVerified(QUIZ_KEY, merge(await loadPrivate(QUIZ_KEY), old))
  } else {
    const kept = (await loadPrivate(DAMAGED_KEY)) ?? []
    if (!kept.includes(text)) await savePrivateVerified(DAMAGED_KEY, [...kept, text])
  }
  // Another tab may have changed it meanwhile. Then it is moved next time.
  if (readOldText() === text) localStorage.removeItem(OLD_QUIZ_KEY)
}

export function migrateQuiz() {
  return inOrder(migrate)
}

/** What is saved, with anything that could not be moved yet. */
async function read() {
  try {
    await migrate()
  } catch (err) {
    if (err?.code === 'LOCKED') throw err
    console.error('[quiz] move to encrypted storage failed, will retry:', err)
  }
  const saved = await loadPrivate(QUIZ_KEY)
  const old = parseOldText(readOldText())
  return (old ? merge(saved, old) : saved) ?? EMPTY_QUIZ
}

/** Throws while locked. */
export function loadQuiz() {
  return inOrder(read)
}

/** Applies a change to what is saved, and returns the result. */
export function updateQuiz(change) {
  return inOrder(async () => {
    const next = change(await read())
    await savePrivate(QUIZ_KEY, next)
    return next
  })
}

/** Resolves when everything asked for so far is on disk. */
export function flushQuiz() {
  return inOrder(() => {})
}
