// Encrypted storage for the Units Tracker and taper planner: one record in ummi-db/settings.
// Never log or send what is in it.

import { loadPrivate, savePrivate } from './settingsStorage'

const UNITS_KEY = 'units'

export const EMPTY_UNITS = {
  days: {}, // { 'YYYY-MM-DD': { drinks: [{ id, label, type, volume, abv, count }], none } }
  custom: [], // drinks the person described themselves, to add again
  plan: null, // what the person entered in the taper planner, see taper.js
  targets: [], // worked out from the plan: { from: 'YYYY-MM-DD', units, per: 'day' | 'week' }
  warningAgreedAt: null,
}

// One task at a time, so saves land in order.
let queue = Promise.resolve()
function inOrder(task) {
  const run = queue.then(task)
  queue = run.catch(() => {})
  return run
}

/** Throws while locked. */
export function loadUnits() {
  return inOrder(async () => ({ ...EMPTY_UNITS, ...(await loadPrivate(UNITS_KEY)) }))
}

export function saveUnits(units) {
  return inOrder(() => savePrivate(UNITS_KEY, units))
}

/** Resolves when everything asked for so far is on disk. */
export function flushUnits() {
  return inOrder(() => {})
}
