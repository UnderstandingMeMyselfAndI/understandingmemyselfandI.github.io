import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  COUNTERS,
  OTHER_PIN,
  PIN,
  addPersonalData,
  damage,
  openApp,
  openAppFrom,
  rawStores,
  readLocalStorage,
  recordDisk,
  refuseWrites,
  unlockAny,
} from './helpers'

const OLD_KEY = 'daysCounterDates'
const OLD_TEXT = JSON.stringify(COUNTERS)
const putOldText = (text = OLD_TEXT) => localStorage.setItem(OLD_KEY, text)
const oldText = () => localStorage.getItem(OLD_KEY)

/** Everything on the device: localStorage and every store. */
async function wholeDevice(app) {
  return JSON.stringify([readLocalStorage(), await rawStores(app)])
}

async function expectNoPlaintext(app) {
  const device = await wholeDevice(app)
  for (const secret of [OLD_KEY, 'No drinks', '🌱', '2026-11-24', '12.75', 'dailyCost', 'selectedDate']) {
    expect(device).not.toContain(secret)
  }
}

let errors
beforeEach(() => {
  errors = vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => errors.mockRestore())

describe('saving counters', () => {
  it('keeps them after a reload, encrypted', async () => {
    const app = await openApp()
    expect(await app.counters.loadCounters()).toEqual([])
    await app.counters.saveCounters(COUNTERS)
    const reloaded = await openApp()
    expect(await reloaded.counters.loadCounters()).toEqual(COUNTERS)
    await expectNoPlaintext(reloaded)
  })

  it('keeps the last of several quick changes', async () => {
    const app = await openApp()
    for (const label of ['S', 'So', 'Sob', 'Sober']) app.counters.saveCounters([{ ...COUNTERS[0], label }])
    await app.counters.flushCounters()
    expect((await (await openApp()).counters.loadCounters())[0].label).toBe('Sober')
  })

  it('keeps an unreadable record instead of overwriting it', async () => {
    const app = await openApp()
    await damage(app, 'settings', { key: 'daysCounter' })
    expect(await app.counters.loadCounters()).toEqual([])
    await app.counters.saveCounters(COUNTERS)
    expect(await app.counters.loadCounters()).toEqual(COUNTERS)
    const keys = (await rawStores(app)).settings.map((record) => record.key)
    expect(keys.some((key) => key.startsWith('daysCounter.unreadable'))).toBe(true)
  })
})

describe('moving counters from an older version', () => {
  it('moves them and leaves no plaintext anywhere', async () => {
    putOldText()
    const app = await openApp()
    await app.counters.migrateDaysCounter()
    expect(oldText()).toBeNull()
    expect(await app.counters.loadCounters()).toEqual(COUNTERS)
    await expectNoPlaintext(app)
  })

  it('works on a device that already has other data, without changing the database version', async () => {
    const before = await openApp()
    await addPersonalData(before)
    await before.settings.clearAllSettings()
    await before.settings.saveApp({ quizEnabled: false })
    const { version } = await before.db.openDb()
    putOldText()
    const app = await openApp()
    expect(await app.counters.loadCounters()).toEqual(COUNTERS)
    expect(await app.settings.loadApp()).toEqual({ quizEnabled: false })
    expect(await app.wins.listEntries()).toHaveLength(1)
    expect((await app.db.openDb()).version).toBe(version)
  })

  it('is safe to run twice, also at the same time', async () => {
    putOldText()
    const app = await openApp()
    await Promise.all([app.counters.migrateDaysCounter(), app.counters.loadCounters(), app.counters.migrateDaysCounter()])
    await app.counters.migrateDaysCounter()
    expect(await app.counters.loadCounters()).toEqual(COUNTERS)
  })

  it('writes nothing when there is nothing to move', async () => {
    putOldText('[]')
    const app = await openApp()
    await app.counters.migrateDaysCounter()
    expect(oldText()).toBeNull()
    expect((await rawStores(app)).settings).toEqual([])
  })

  it('keeps everything if the tab closes after any single write', async () => {
    putOldText()
    const app = await openApp()
    const states = await recordDisk(app, () => app.counters.migrateDaysCounter())
    expect(states.length).toBeGreaterThan(2)
    for (const [step, state] of states.entries()) {
      const reopened = await openAppFrom(state)
      expect(await reopened.counters.loadCounters(), `after write ${step}`).toEqual(COUNTERS)
      await expectNoPlaintext(reopened)
    }
  })

  it('adds to counters that are already encrypted, and keeps newer edits', async () => {
    const app = await openApp()
    const edited = { ...COUNTERS[0], label: 'Edited since' }
    await app.counters.saveCounters([edited])
    putOldText()
    expect(await (await openApp()).counters.loadCounters()).toEqual([edited, COUNTERS[1]])
  })
})

describe('when the move fails', () => {
  async function expectRetryWorks() {
    const app = await openApp()
    expect(await app.counters.loadCounters()).toEqual(COUNTERS)
    expect(oldText()).toBeNull()
    await expectNoPlaintext(app)
  }

  it('keeps and shows the old counters if storage is full, then retries', async () => {
    putOldText()
    const app = await openApp()
    refuseWrites()
    await expect(app.counters.migrateDaysCounter()).rejects.toThrow()
    expect(oldText()).toBe(OLD_TEXT)
    expect(await app.counters.loadCounters()).toEqual(COUNTERS)
    vi.restoreAllMocks()
    await expectRetryWorks()
  })

  it('keeps the old counters if the encrypted copy cannot be read back', async () => {
    putOldText()
    const app = await openApp()
    const { put } = IDBObjectStore.prototype
    vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (record) {
      const broken = record.key === 'daysCounter' ? { ...record, payload: { ...record.payload, ct: 'AAAA' } } : record
      return put.call(this, broken)
    })
    await expect(app.counters.migrateDaysCounter()).rejects.toThrow('does not match')
    expect(oldText()).toBe(OLD_TEXT)
    vi.restoreAllMocks()
    await expectRetryWorks()
  })
})

describe('old data that is malformed', () => {
  it.each(['{not json', '{"a":1}', '"text"', '42', '', '[{"id":1,"label":"cut o'])(
    'does not crash on %j and keeps the original, encrypted',
    async (text) => {
      putOldText(text)
      const app = await openApp()
      expect(await app.counters.loadCounters()).toEqual([])
      expect(oldText()).toBeNull()
      expect(await app.settings.loadPrivate('daysCounter.damaged')).toEqual([text])
    },
  )

  it('keeps the good counters and the original text when only some are broken', async () => {
    const text = JSON.stringify([null, COUNTERS[0], 'x', COUNTERS[1]])
    putOldText(text)
    const app = await openApp()
    expect(await app.counters.loadCounters()).toEqual(COUNTERS)
    expect(await app.settings.loadPrivate('daysCounter.damaged')).toEqual([text])
    await expectNoPlaintext(app)
  })

  it('keeps counters without an id and does not double them', async () => {
    const old = [{ label: 'A' }, { label: 'B' }]
    putOldText(JSON.stringify(old))
    const app = await openApp()
    await app.counters.migrateDaysCounter()
    putOldText(JSON.stringify(old))
    expect(await app.counters.loadCounters()).toEqual(old)
  })
})

describe('with a passcode', () => {
  it('waits for the unlock and changes nothing before it', async () => {
    await (await openApp()).gate.createPasscode(PIN)
    putOldText()
    const app = await openApp()
    const locked = await wholeDevice(app)
    await expect(app.counters.migrateDaysCounter()).rejects.toMatchObject({ code: 'LOCKED' })
    await expect(app.counters.loadCounters()).rejects.toMatchObject({ code: 'LOCKED' })
    await expect(app.counters.saveCounters([])).rejects.toMatchObject({ code: 'LOCKED' })
    expect(await wholeDevice(app)).toBe(locked)

    await app.gate.unlock(PIN)
    await app.counters.migrateDaysCounter()
    expect(await app.counters.loadCounters()).toEqual(COUNTERS)
    await expectNoPlaintext(app)
  })

  it('keeps moved counters readable when it is set, changed and removed', async () => {
    putOldText()
    let app = await openApp()
    await app.counters.migrateDaysCounter()
    const steps = [
      () => app.gate.createPasscode(PIN),
      () => app.gate.changePasscode(PIN, OTHER_PIN),
      () => app.gate.disablePasscode(OTHER_PIN),
    ]
    for (const step of steps) {
      await step()
      app = await openApp()
      expect(await unlockAny(app, PIN, OTHER_PIN)).toBe(true)
      expect(await app.counters.loadCounters()).toEqual(COUNTERS)
      await expectNoPlaintext(app)
    }
  })
})

describe('clearing data removes encrypted counters and any old plaintext', () => {
  it.each([
    ['a forgotten-passcode reset', (app) => app.gate.resetPasscode()],
    [
      'Clear Your Data, keeping the passcode',
      async (app) => {
        const { useAppStore } = await import('@store/useAppStore')
        await useAppStore.getState().clearIDB()
        await app.gate.unlock(PIN)
      },
    ],
    [
      'Clear Your Data, with the passcode',
      async () => {
        const { useAppStore } = await import('@store/useAppStore')
        await useAppStore.getState().clearIDB({ alsoClearPasscode: true })
      },
    ],
  ])('%s', async (_label, clear) => {
    vi.stubGlobal('window', { location: { reload: vi.fn() } })
    const app = await openApp()
    await app.counters.saveCounters(COUNTERS)
    await app.gate.createPasscode(PIN)
    putOldText()
    await clear(app)
    expect(oldText()).toBeNull()
    expect((await rawStores(app)).settings).toEqual([])
    expect(await app.counters.loadCounters()).toEqual([])
  })
})
