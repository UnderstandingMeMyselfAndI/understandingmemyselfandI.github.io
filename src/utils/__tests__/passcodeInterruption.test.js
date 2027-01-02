// A passcode change that is cut short must never hide or lose anything.
import { Keystore } from 'keystore-kit'
import { describe, expect, it, vi } from 'vitest'
import {
  OTHER_PIN,
  PIN,
  addPersonalData,
  damage,
  openApp,
  openAppFrom,
  rawStores,
  readPersonalData,
  recordDisk,
  refuseWrites,
  unlockAny,
} from './helpers'

const ACTIONS = {
  setting: { needsPasscode: false, run: (app) => app.gate.createPasscode(PIN) },
  changing: { needsPasscode: true, run: (app) => app.gate.changePasscode(PIN, OTHER_PIN) },
  removing: { needsPasscode: true, run: (app) => app.gate.disablePasscode(PIN) },
}

async function appFor({ needsPasscode }) {
  const app = await openApp()
  await addPersonalData(app)
  if (needsPasscode) await app.gate.createPasscode(PIN)
  return { app, before: await readPersonalData(app) }
}

async function expectAllDataAfterReload(before) {
  const app = await openApp()
  expect(await unlockAny(app, PIN, OTHER_PIN)).toBe(true)
  expect(await readPersonalData(app)).toEqual(before)
}

describe.each(Object.entries(ACTIONS))('%s the passcode', (_name, action) => {
  it('keeps everything if the tab closes after any single write', async () => {
    const { app, before } = await appFor(action)
    const states = await recordDisk(app, () => action.run(app))
    expect(states.length).toBeGreaterThan(2)
    for (const [step, state] of states.entries()) {
      const reopened = await openAppFrom(state)
      expect(await unlockAny(reopened, PIN, OTHER_PIN), `locked out after write ${step}`).toBe(true)
      expect(await readPersonalData(reopened), `after write ${step}`).toEqual(before)
    }
  })

  it('keeps everything if the browser refuses to save the passcode', async () => {
    for (const failing of [1, 2]) {
      const { app, before } = await appFor(action)
      const { setItem } = localStorage
      let count = 0
      localStorage.setItem = (...args) => {
        count += 1
        if (count === failing) throw new DOMException('Storage is full', 'QuotaExceededError')
        setItem(...args)
      }
      await action.run(app).catch(() => {})
      localStorage.setItem = setItem
      expect(await readPersonalData(app)).toEqual(before)
      await expectAllDataAfterReload(before)
      localStorage.clear()
      await app.wins.deleteAllData()
      await app.settings.clearAllSettings()
    }
  })
})

it('never locks people out if the tab closes while a forgotten passcode is being reset', async () => {
  const { app } = await appFor(ACTIONS.removing)
  localStorage.setItem('ummi.biometric.enabled', 'true')
  localStorage.setItem('ummi.biometric.encryptedKey', '{"encrypted":"x","prf":true}')
  for (const state of await recordDisk(app, () => app.gate.resetPasscode())) {
    expect(await unlockAny(await openAppFrom(state), PIN)).toBe(true)
  }
})

it('a passcode set after removing one survives a reload', async () => {
  const { app, before } = await appFor(ACTIONS.removing)
  await app.gate.disablePasscode(PIN)
  await app.gate.createPasscode(OTHER_PIN)
  const reloaded = await openApp()
  expect(await reloaded.gate.unlock(OTHER_PIN)).toBe(true)
  expect(await readPersonalData(reloaded)).toEqual(before)
})

describe.each(['setting', 'removing'])('%s the passcode when the database refuses a write', (name) => {
  const action = ACTIONS[name]

  it.each([
    ['the first', (count) => count === 1],
    ['the second', (count) => count === 2],
    ['the third', (count) => count === 3],
    ['every', () => true],
  ])('reports the error at %s write, changes nothing and can be tried again', async (_label, refuse) => {
    const { app, before } = await appFor(action)
    const saved = await rawStores(app)
    refuseWrites(refuse)
    await expect(action.run(app)).rejects.toThrow()
    vi.restoreAllMocks()

    expect(app.gate.hasPasscode()).toBe(action.needsPasscode)
    expect(await rawStores(app)).toEqual(saved)
    expect(await readPersonalData(app)).toEqual(before)
    await action.run(app)
    expect(app.gate.hasPasscode()).toBe(!action.needsPasscode)
    await expectAllDataAfterReload(before)
  })
})

it.each(['setting', 'removing'])('keeps an entry saved while %s the passcode', async (name) => {
  const { app, before } = await appFor(ACTIONS[name])
  const [entry] = await app.wins.listEntries()
  await Promise.all([ACTIONS[name].run(app), app.wins.saveEntry({ ...entry, title: 'Saved meanwhile' })])
  await expectAllDataAfterReload({ ...before, titles: ['Saved meanwhile'] })
})

describe('records that cannot be opened', () => {
  it.each(['setting', 'removing'])('do not get in the way of %s the passcode, and are left untouched', async (name) => {
    const { app, before } = await appFor(ACTIONS[name])
    const blank = await app.wins.createEntry()
    await damage(app, 'smallWinsEntries', blank)
    const find = async () => (await rawStores(app)).smallWinsEntries.find((record) => record.id === blank.id)
    const damaged = await find()

    await ACTIONS[name].run(app)
    expect(await find()).toEqual(damaged)
    await expectAllDataAfterReload(before)
  })

  it('are kept when settings are saved over them, until all data is cleared', async () => {
    const { app } = await appFor(ACTIONS.setting)
    await damage(app, 'settings', { key: 'app' })
    const [damaged] = (await rawStores(app)).settings
    await app.gate.createPasscode(PIN)
    expect(await app.settings.loadApp()).toBeNull()

    await app.settings.saveApp({ quizEnabled: false })
    await app.settings.saveApp({ quizEnabled: true })
    expect(await app.settings.loadApp()).toEqual({ quizEnabled: true })
    const kept = (await rawStores(app)).settings.filter((record) => record.key.startsWith('app.unreadable'))
    expect(kept.map((record) => record.payload)).toEqual([damaged.payload])

    await app.settings.clearAllSettings()
    expect((await rawStores(app)).settings).toEqual([])
  })
})

// Older versions could leave some stores under the device key with a passcode set.
describe('people already caught by the old bug get their data back', () => {
  async function stuckApp(storeNames) {
    const { app, before } = await appFor(ACTIONS.changing)
    const bytes = Uint8Array.from(atob(localStorage.getItem('ummi.security.deviceKey')), (c) => c.charCodeAt(0))
    const deviceKey = await crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt'])
    const passcodeKey = app.gate.getActiveKey()
    for (const name of storeNames) {
      for (const record of (await rawStores(app))[name].filter((item) => item.payload)) {
        const value = await app.crypto.decryptJson(passcodeKey, record.payload)
        const payload = await app.crypto.encryptJson(deviceKey, value)
        await app.db.withStore(name, 'readwrite', (store) => app.db.promisify(store.put({ ...record, payload })))
      }
    }
    return { app, before }
  }

  it.each([
    ['everything', ['smallWinsEntries', 'smallWinsPeople', 'settings']],
    ['only the entries', ['smallWinsEntries']],
    ['the people and settings', ['smallWinsPeople', 'settings']],
  ])('when %s stayed behind', async (_label, stores) => {
    const { before } = await stuckApp(stores)
    await expectAllDataAfterReload(before)
  })

  it('together with entries they added since', async () => {
    const { app, before } = await stuckApp(['smallWinsEntries'])
    await app.wins.saveEntry({ ...(await app.wins.createEntry()), title: 'Written later', description: '' })
    await expectAllDataAfterReload({
      ...before,
      titles: [...before.titles, 'Written later'].sort(),
      descriptions: ['', ...before.descriptions],
    })
  })

  it('when they unlock with biometrics', async () => {
    const { before } = await stuckApp(['smallWinsEntries', 'smallWinsPeople', 'settings'])
    const app = await openApp()
    vi.spyOn(Keystore.prototype, 'unlockBiometric').mockImplementation(function () {
      return this.unlockPIN(PIN)
    })
    expect(await app.gate.unlockWithBiometric()).toBe(true)
    expect(await readPersonalData(app)).toEqual(before)
  })

  it('at a later unlock, if storage is full at the first one', async () => {
    const { before } = await stuckApp(['smallWinsEntries', 'smallWinsPeople', 'settings'])
    const app = await openApp()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    refuseWrites()
    expect(await app.gate.unlock(PIN)).toBe(true)
    vi.restoreAllMocks()
    await expectAllDataAfterReload(before)
  })
})
