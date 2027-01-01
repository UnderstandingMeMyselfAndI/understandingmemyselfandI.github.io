import { expect, it } from 'vitest'
import { PIN, UNITS, openApp, rawStores, readLocalStorage } from './helpers'

it('starts empty, and keeps the log, drinks and targets encrypted', async () => {
  const app = await openApp()
  expect(await app.units.loadUnits()).toEqual({ days: {}, custom: [], plan: null, targets: [], warningAgreedAt: null })
  await app.units.saveUnits(UNITS)
  const reloaded = await openApp()
  expect(await reloaded.units.loadUnits()).toEqual(UNITS)
  const device = JSON.stringify([readLocalStorage(), await rawStores(reloaded)])
  for (const secret of ['Zoë wine', '2026-11-25', '41.5', 'drinks', 'targets', 'reduceBy']) expect(device).not.toContain(secret)
})

it('keeps the last of several quick changes', async () => {
  const app = await openApp()
  for (const units of [1, 2, 3]) app.units.saveUnits({ ...UNITS, targets: [{ ...UNITS.targets[0], units }] })
  await app.units.flushUnits()
  expect((await app.units.loadUnits()).targets[0].units).toBe(3)
})

it('cannot be read while locked, and is gone after the data is cleared', async () => {
  const app = await openApp()
  await app.units.saveUnits(UNITS)
  await app.gate.createPasscode(PIN)
  const locked = await openApp()
  await expect(locked.units.loadUnits()).rejects.toThrow()
  await locked.gate.unlock(PIN)
  expect(await locked.units.loadUnits()).toEqual(UNITS)
  await locked.settings.clearAllSettings()
  expect((await locked.units.loadUnits()).days).toEqual({})
})
