import { expect, it } from 'vitest'
import { PIN, openApp, rawStores, readLocalStorage } from './helpers'

const SAVED = {
  urgeLog: { entries: [{ id: 'a', at: '2026-11-25T21:30', strength: 8, triggers: ['lonely'], note: 'Rang Zoë' }] },
  slipPlan: { people: 'Zoë', safe: 'Her flat', firstHour: 'Tea', words: 'Start again', slips: [] },
  futureMe: { targets: [{ id: 'b', title: 'Swimming', by: '2027-06-01', steps: [{ id: 'c', text: 'Buy goggles', done: false }] }] },
  goodThings: { items: [{ id: 'd', text: 'Feed the ducks', on: '', done: '2026-11-26T10:00', felt: 'better' }] },
  threeThings: { days: [{ id: 'e', on: '2026-11-27', things: [{ what: 'Hot toast', why: 'Zoë' }] }] },
}
const names = Object.keys(SAVED)
const save = (app) => Promise.all(names.map((name) => app.recovery[name].save(SAVED[name])))

it('keeps what people write encrypted', async () => {
  const app = await openApp()
  expect(await app.recovery.urgeLog.load()).toEqual({ entries: [] })
  await save(app)
  const reloaded = await openApp()
  for (const name of names) expect(await reloaded.recovery[name].load()).toEqual(SAVED[name])
  const device = JSON.stringify([readLocalStorage(), await rawStores(reloaded)])
  for (const secret of ['Zoë', '2026-11-25', 'lonely', 'Her flat', 'Swimming', 'Buy goggles', 'Feed the ducks', 'Hot toast']) {
    expect(device).not.toContain(secret)
  }
})

it('keeps the last of several quick changes', async () => {
  const app = await openApp()
  for (const people of ['A', 'B', 'C']) app.recovery.slipPlan.save({ people })
  await app.recovery.flushRecovery()
  expect((await app.recovery.slipPlan.load()).people).toBe('C')
})

it('cannot be read while locked, and is gone after the data is cleared', async () => {
  const app = await openApp()
  await save(app)
  await app.gate.createPasscode(PIN)
  const locked = await openApp()
  for (const name of names) await expect(locked.recovery[name].load()).rejects.toThrow()
  await locked.gate.unlock(PIN)
  for (const name of names) expect(await locked.recovery[name].load()).toEqual(SAVED[name])
  await locked.settings.clearAllSettings()
  expect((await locked.recovery.futureMe.load()).targets).toEqual([])
})
