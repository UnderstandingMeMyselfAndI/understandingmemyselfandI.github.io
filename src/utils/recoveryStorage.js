// Encrypted storage for the recovery tools: one record each in ummi-db/settings.
// Never log or send what is in them.

import { loadPrivate, savePrivate } from './settingsStorage'

function privateRecord(key, empty) {
  // One task at a time, so saves land in order.
  let queue = Promise.resolve()
  const inOrder = (task) => {
    const run = queue.then(task)
    queue = run.catch(() => {})
    return run
  }
  return {
    /** Throws while locked. */
    load: () => inOrder(async () => ({ ...empty, ...(await loadPrivate(key)) })),
    save: (value) => inOrder(() => savePrivate(key, value)),
    /** Resolves when everything asked for so far is on disk. */
    flush: () => inOrder(() => {}),
  }
}

// entries: { id, at: 'YYYY-MM-DDTHH:mm', strength, after, triggers, note, did, next }
export const urgeLog = privateRecord('urgeLog', { entries: [] })

// slips: { id, at: 'YYYY-MM-DDTHH:mm', ledTo, change }
export const slipPlan = privateRecord('slipPlan', { people: '', safe: '', firstHour: '', words: '', slips: [] })

// targets: { id, title, picture, by: 'YYYY-MM-DD' or '', steps: [{ id, text, done }], obstacle, response, reached }
export const futureMe = privateRecord('futureMe', { targets: [] })

// items: { id, text, on: 'YYYY-MM-DD' or '', done: 'YYYY-MM-DDTHH:mm' or '', felt: 'better' | 'same' | 'worse' | '' }
export const goodThings = privateRecord('goodThings', { items: [] })

// days: { id, on: 'YYYY-MM-DD', things: [{ what, why }] }, one for each day
export const threeThings = privateRecord('threeThings', { days: [] })

export const flushRecovery = () =>
  Promise.all([urgeLog, slipPlan, futureMe, goodThings, threeThings].map((record) => record.flush()))
