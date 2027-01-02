// Encrypted storage for the Days Counter: one record in ummi-db/settings.
// Older versions kept the counters as plaintext in localStorage. They are moved
// here, and the plaintext is deleted only after the encrypted copy was read back.

import { ensureKey, isDryRun } from './securityGate'
import { OLD_DAYS_COUNTER_KEY } from './plaintextData'
import { loadPrivate, savePrivate, savePrivateVerified } from './settingsStorage'

const COUNTERS_KEY = 'daysCounter'
const DAMAGED_KEY = 'daysCounter.damaged' // old text we could not fully read, kept as it was

// One task at a time, so saves land in order and never cross a migration.
let queue = Promise.resolve()
function inOrder(task) {
  const run = queue.then(task)
  queue = run.catch(() => {})
  return run
}

function readOldText() {
  if (isDryRun()) return null
  try {
    return localStorage.getItem(OLD_DAYS_COUNTER_KEY)
  } catch {
    return null
  }
}

const isCounter = (item) => item !== null && typeof item === 'object' && !Array.isArray(item)

function parseOldText(text) {
  if (text === null) return { counters: [], damaged: false }
  try {
    const items = JSON.parse(text)
    const counters = items.filter(isCounter)
    return { counters, damaged: counters.length !== items.length }
  } catch {
    return { counters: [], damaged: true }
  }
}

function merge(saved, old) {
  const identity = (item) => item.id ?? JSON.stringify(item)
  const known = new Set(saved.map(identity))
  return [...saved, ...old.filter((item) => !known.has(identity(item)))]
}

async function migrate() {
  const text = readOldText()
  if (text === null) return
  await ensureKey() // throws while locked, so the old copy waits for the unlock

  const { counters, damaged } = parseOldText(text)
  if (damaged) {
    const kept = (await loadPrivate(DAMAGED_KEY)) ?? []
    if (!kept.includes(text)) await savePrivateVerified(DAMAGED_KEY, [...kept, text])
  }
  if (counters.length > 0) {
    await savePrivateVerified(COUNTERS_KEY, merge((await loadPrivate(COUNTERS_KEY)) ?? [], counters))
  }
  // Another tab may have changed it meanwhile. Then it is moved next time.
  if (readOldText() === text) localStorage.removeItem(OLD_DAYS_COUNTER_KEY)
}

export function migrateDaysCounter() {
  return inOrder(migrate)
}

/** Throws while locked. If the move fails, the old counters are still shown. */
export function loadCounters() {
  return inOrder(async () => {
    try {
      await migrate()
    } catch (err) {
      if (err?.code === 'LOCKED') throw err
      console.error('[daysCounter] move to encrypted storage failed, will retry:', err)
    }
    return merge((await loadPrivate(COUNTERS_KEY)) ?? [], parseOldText(readOldText()).counters)
  })
}

export function saveCounters(counters) {
  return inOrder(() => savePrivate(COUNTERS_KEY, counters))
}

/** Resolves when everything asked for so far is on disk. */
export function flushCounters() {
  return inOrder(() => {})
}
