// Biometric unlock is not covered. It needs a real device, so check it by hand.
import { describe, expect, it } from 'vitest'
import { OTHER_PIN, PIN, WIN, addPersonalData, openApp, rawStores, readPersonalData } from './helpers'

async function appWithData() {
  const app = await openApp()
  await addPersonalData(app)
  return { app, before: await readPersonalData(app) }
}

/** Every encrypted record in the database must open with the key now in use. */
async function expectEveryStoreOpens(app) {
  const key = await app.gate.ensureKey()
  for (const [name, records] of Object.entries(await rawStores(app))) {
    const encrypted = records.filter((record) => record.payload)
    // A new store must also be filled in addPersonalData(), or this fails.
    expect(encrypted.length, `no encrypted test data in ${name}`).toBeGreaterThan(0)
    for (const record of encrypted) {
      await expect(app.crypto.decryptJson(key, record.payload), name).resolves.toBeDefined()
    }
  }
}

describe('setting a passcode', () => {
  it('keeps everything readable, now and after a reload', async () => {
    const { app, before } = await appWithData()
    await app.gate.createPasscode(PIN)
    expect(await readPersonalData(app)).toEqual(before)

    const reloaded = await openApp()
    expect(reloaded.gate.isUnlocked()).toBe(false)
    expect(await reloaded.gate.unlock(PIN)).toBe(true)
    expect(await readPersonalData(reloaded)).toEqual(before)
  })

  it('moves every store to the new key', async () => {
    const { app } = await appWithData()
    const oldKey = await app.gate.ensureKey()
    await app.gate.createPasscode(PIN)
    await expectEveryStoreOpens(app)
    for (const records of Object.values(await rawStores(app))) {
      for (const record of records.filter((item) => item.payload)) {
        await expect(app.crypto.decryptJson(oldKey, record.payload)).rejects.toThrow()
      }
    }
  })

  it.each(['12345', 'abcdef', '12 456'])('refuses "%s" and changes nothing', async (bad) => {
    const { app, before } = await appWithData()
    await expect(app.gate.createPasscode(bad)).rejects.toThrow()
    expect(app.gate.hasPasscode()).toBe(false)
    expect(await readPersonalData(app)).toEqual(before)
  })

  it('refuses to replace an existing passcode', async () => {
    const { app, before } = await appWithData()
    await app.gate.createPasscode(PIN)
    await expect(app.gate.createPasscode(OTHER_PIN)).rejects.toThrow('already set')
    expect(await readPersonalData(app)).toEqual(before)
  })
})

describe('locking and unlocking', () => {
  it('blocks reading and saving while locked, then restores access', async () => {
    const { app, before } = await appWithData()
    await app.gate.createPasscode(PIN)
    const seen = []
    app.gate.subscribeLockState((state) => seen.push(state.unlocked))

    app.gate.lock()
    expect(app.gate.isUnlocked()).toBe(false)
    expect(() => app.gate.getActiveKey()).toThrow('locked')
    await expect(app.wins.listEntries()).rejects.toMatchObject({ code: 'LOCKED' })
    await expect(app.wins.createEntry()).rejects.toMatchObject({ code: 'LOCKED' })
    await expect(app.settings.saveApp({})).rejects.toMatchObject({ code: 'LOCKED' })

    expect(await app.gate.unlock(PIN)).toBe(true)
    expect(await readPersonalData(app)).toEqual(before)
    expect(seen).toEqual([false, true])
  })

  it('rejects a wrong passcode without damaging data', async () => {
    const { app, before } = await appWithData()
    await app.gate.createPasscode(PIN)
    app.gate.lock()
    const saved = await rawStores(app)

    expect(await app.gate.unlock(OTHER_PIN)).toBe(false)
    expect(await app.gate.verifyPasscode(OTHER_PIN)).toBe(false)
    expect(app.gate.isUnlocked()).toBe(false)
    await expect(app.gate.changePasscode(OTHER_PIN, '999999')).rejects.toThrow('incorrect')
    await expect(app.gate.disablePasscode(OTHER_PIN)).rejects.toThrow('incorrect')

    expect(await rawStores(app)).toEqual(saved)
    expect(await app.gate.unlock(PIN)).toBe(true)
    expect(await readPersonalData(app)).toEqual(before)
  })
})

it('changing the passcode keeps everything readable and retires the old one', async () => {
  const { app, before } = await appWithData()
  await app.gate.createPasscode(PIN)
  await app.gate.changePasscode(PIN, OTHER_PIN)

  const reloaded = await openApp()
  expect(await reloaded.gate.unlock(PIN)).toBe(false)
  expect(await reloaded.gate.unlock(OTHER_PIN)).toBe(true)
  expect(await readPersonalData(reloaded)).toEqual(before)
})

describe('removing the passcode', () => {
  it('keeps everything readable without a passcode, also after a reload', async () => {
    const { app, before } = await appWithData()
    await app.gate.createPasscode(PIN)
    await app.gate.disablePasscode(PIN)
    await expectEveryStoreOpens(app)

    const reloaded = await openApp()
    expect(reloaded.gate.hasPasscode()).toBe(false)
    expect(await readPersonalData(reloaded)).toEqual(before)
  })
})

it('resetting a forgotten passcode wipes the data and allows a fresh start', async () => {
  const { app } = await appWithData()
  await app.gate.createPasscode(PIN)
  await app.gate.resetPasscode()
  expect(app.gate.hasPasscode()).toBe(false)
  expect(await readPersonalData(app)).toEqual({
    titles: [],
    descriptions: [],
    people: [],
    settings: null,
    counters: [],
    units: app.units.EMPTY_UNITS,
    quiz: app.quiz.EMPTY_QUIZ,
  })
  await addPersonalData(app)
  expect((await readPersonalData(app)).titles).toEqual([WIN.title])
})

it('adds missing stores to an older database without losing entries', async () => {
  const { app, before } = await appWithData()
  const { smallWinsEntries } = await rawStores(app)
  ;(await app.db.openDb()).close()
  await new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase('ummi-db')
    request.onsuccess = resolve
    request.onerror = () => reject(request.error)
  })
  const old = await new Promise((resolve, reject) => {
    const request = indexedDB.open('ummi-db', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('smallWinsEntries', { keyPath: 'id' })
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  await new Promise((resolve) => {
    const tx = old.transaction('smallWinsEntries', 'readwrite')
    smallWinsEntries.forEach((record) => tx.objectStore('smallWinsEntries').put(record))
    tx.oncomplete = resolve
  })
  old.close()

  const upgraded = await openApp()
  expect(Object.keys(await rawStores(upgraded)).sort()).toEqual(['settings', 'smallWinsEntries', 'smallWinsPeople'])
  expect((await readPersonalData(upgraded)).titles).toEqual(before.titles)
})
