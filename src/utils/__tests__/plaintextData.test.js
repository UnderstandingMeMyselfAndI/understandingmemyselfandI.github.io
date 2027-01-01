import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { isPersonalKey } from '../plaintextData'
import { PIN, damage, openApp, rawStores, readLocalStorage } from './helpers'

const wheel = (n) => ({ scores: { health: n }, notes: `Private note ${n}`, date: `2026-0${n}-01T10:00:00.000Z` })
const [W1, W2, W3] = [wheel(1), wheel(2), wheel(3)]
const oldCopy = (wheelHistory, more = {}) =>
  JSON.stringify({ state: { theme: 'dark', rememberWheels: true, wheelHistory, ...more }, version: 0 })

/** A page load, with the old key-value store and the import code. */
async function open() {
  const app = await openApp()
  const [kv, legacy] = await Promise.all([import('idb-keyval'), import('../migrateKeyvalToSettings')])
  return { ...app, kv, legacy }
}

/** A device where the import ran earlier: a renamed plaintext copy next to encrypted settings. */
async function upgraded(oldWheels, encrypted) {
  const app = await open()
  await app.kv.set('ummi-migrated', oldCopy(oldWheels))
  if (encrypted) await app.settings.saveApp(encrypted)
  await app.settings.saveMeta({ migrationVersion: 5 })
  return app
}

const wheels = async (app) => (await app.settings.loadApp())?.wheelHistory
const marker = (app) => app.settings.loadPrivate('wheelHistory.imported')

async function wholeDevice(app) {
  return JSON.stringify([readLocalStorage(), await app.kv.entries(), await rawStores(app)])
}

/** The browser dies after `allowed` writes to any database or localStorage. Returns true if it died. */
async function dieAfter(allowed, action) {
  let count = 0
  let died = false
  const check = () => {
    count += 1
    if (count > allowed) died = true
    return died
  }
  for (const method of ['put', 'delete', 'clear']) {
    const original = IDBObjectStore.prototype[method]
    vi.spyOn(IDBObjectStore.prototype, method).mockImplementation(function (...args) {
      if (check()) {
        this.transaction.abort()
        throw new Error('The browser died')
      }
      return original.apply(this, args)
    })
  }
  const originals = {}
  for (const method of ['setItem', 'removeItem']) {
    originals[method] = localStorage[method]
    localStorage[method] = (...args) => (check() ? undefined : originals[method](...args))
  }
  await action().catch(() => {})
  vi.restoreAllMocks()
  Object.assign(localStorage, originals)
  vi.spyOn(console, 'error').mockImplementation(() => {})
  return died
}

beforeEach(() => void vi.spyOn(console, 'error').mockImplementation(() => {}))
afterEach(() => vi.restoreAllMocks())

describe('removing the old plaintext copy of the Wheel of Life', () => {
  it('imports from the live version, then leaves no plaintext', async () => {
    const app = await open()
    await app.kv.set('ummi', oldCopy([W1, W2]))
    await app.legacy.migrateIfNeeded()
    expect(await wheels(app)).toEqual([W1, W2])
    expect(await app.kv.keys()).toEqual([])
    expect(await wholeDevice(app)).not.toContain('Private note')
  })

  it('removes a leftover copy when every wheel is already encrypted', async () => {
    const app = await upgraded([W1, W2], { wheelHistory: [W1, W2, W3], rememberWheels: true })
    await app.legacy.migrateIfNeeded()
    expect(await app.kv.keys()).toEqual([])
    expect(await wheels(app)).toEqual([W1, W2, W3])
    expect(await marker(app)).toBeNull()
  })

  it('imports wheels that are not in the encrypted history, in date order', async () => {
    const app = await upgraded([W1, W2], { wheelHistory: [W2, W3], rememberWheels: false })
    await app.legacy.migrateIfNeeded()
    expect(await app.settings.loadApp()).toEqual({ wheelHistory: [W1, W2, W3], rememberWheels: false })
    expect(await app.kv.keys()).toEqual([])
    expect(await wholeDevice(app)).not.toContain('Private note')
  })

  it('imports a field that was never imported and keeps newer settings', async () => {
    const app = await upgraded([W1], { rememberWheels: false })
    await app.legacy.migrateIfNeeded()
    expect(await app.settings.loadApp()).toEqual({ rememberWheels: false, wheelHistory: [W1] })
    expect(await app.kv.keys()).toEqual([])
  })

  it('does not bring back a wheel that is deleted after the import', async () => {
    const app = await upgraded([W1, W2], { wheelHistory: [W2], rememberWheels: true })
    await app.legacy.migrateIfNeeded()
    await app.settings.saveApp({ wheelHistory: [W2], rememberWheels: true })
    const again = await open()
    await Promise.all([again.legacy.migrateIfNeeded(), again.legacy.migrateIfNeeded()])
    expect(await wheels(again)).toEqual([W2])
  })

  it('does not bring it back even if the old copy could not be deleted the first time', async () => {
    const app = await upgraded([W1, W2], { wheelHistory: [W2], rememberWheels: true })
    const remove = IDBObjectStore.prototype.delete
    vi.spyOn(IDBObjectStore.prototype, 'delete').mockImplementation(function (key) {
      if (key === 'ummi-migrated') throw new Error('Cannot delete')
      return remove.call(this, key)
    })
    await app.legacy.migrateIfNeeded()
    vi.restoreAllMocks()
    expect(await app.kv.keys()).toEqual(['ummi-migrated'])
    expect(await wheels(app)).toEqual([W1, W2])
    await app.settings.saveApp({ wheelHistory: [], rememberWheels: true })
    const next = await open()
    await next.legacy.migrateIfNeeded()
    expect(await wheels(next)).toEqual([])
    expect(await next.kv.keys()).toEqual([])
    expect(await marker(next)).toBeNull()
  })

  it('waits for the passcode', async () => {
    const before = await upgraded([W1], { wheelHistory: [W1], rememberWheels: true })
    await before.gate.createPasscode(PIN)
    const app = await open()
    await app.legacy.migrateIfNeeded()
    expect(await app.kv.keys()).toEqual(['ummi-migrated'])
    expect(await app.gate.unlock(PIN)).toBe(true)
    await app.legacy.migrateIfNeeded()
    expect(await app.kv.keys()).toEqual([])
    expect(await wheels(app)).toEqual([W1])
  })

  it.each([
    ['not JSON', '{"state":{"wheelHis'],
    ['no state', '{}'],
    ['a history that is not a list', JSON.stringify({ state: { wheelHistory: 'x' } })],
  ])('keeps a malformed copy: %s', async (_, text) => {
    const app = await upgraded([], { wheelHistory: [W1] })
    await app.kv.set('ummi-migrated', text)
    await app.legacy.migrateIfNeeded()
    expect(await app.kv.get('ummi-migrated')).toBe(text)
    expect(await wheels(app)).toEqual([W1])
  })

  it('keeps the copy when the encrypted settings are missing or cannot be opened', async () => {
    const app = await upgraded([W1], null)
    await app.legacy.migrateIfNeeded()
    expect(await app.kv.keys()).toEqual(['ummi-migrated'])
    await damage(app, 'settings', { key: 'app' })
    await app.legacy.migrateIfNeeded()
    expect(await app.kv.keys()).toEqual(['ummi-migrated'])
  })

  it('keeps the copy when the encrypted one does not read back the same', async () => {
    const app = await upgraded([W1, W2], { wheelHistory: [W2], rememberWheels: true })
    const put = IDBObjectStore.prototype.put
    vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (value, ...rest) {
      const bad = value?.key === 'app' ? { ...value, payload: { v: 1, iv: 'AAAAAAAAAAAAAAAA', ct: 'AAAA' } } : value
      return put.call(this, bad, ...rest)
    })
    await app.legacy.migrateIfNeeded()
    expect(await app.kv.keys()).toEqual(['ummi-migrated'])
  })

  it('loses nothing if the browser dies at any moment', async () => {
    let writes = 0
    for (let died = true; died; writes += 1) {
      vi.stubGlobal('indexedDB', new IDBFactory())
      localStorage.clear()
      const app = await open()
      await app.kv.set('ummi', oldCopy([W1, W2]))
      died = await dieAfter(writes, app.legacy.migrateIfNeeded)
      const next = await open()
      await next.legacy.migrateIfNeeded()
      expect(await wheels(next), `after ${writes} writes`).toEqual([W1, W2])
      expect(await next.kv.keys(), `after ${writes} writes`).toEqual([])
    }
    expect(writes).toBeGreaterThan(5)
  })
})

const PERSONAL = {
  daysCounterDates: '[{"label":"Private note"}]',
  'ummi-quiz': '{"state":{"history":[{"level":"easy","score":3}],"playCount":4},"version":0}',
  'favourite-12': 'true',
  'fav-7': 'true',
}
const NOT_PERSONAL = { themeOption: 'dark', baseFontSize: '18', cookieConsent: '{}', filterFavs: 'true', favouriteColour: 'x' }

async function addPlaintext(app) {
  Object.entries({ ...PERSONAL, ...NOT_PERSONAL }).forEach(([key, value]) => localStorage.setItem(key, value))
  await app.kv.set('ummi', oldCopy([W1]))
  await app.kv.set('ummi-migrated', oldCopy([W2]))
  await app.settings.saveApp({ wheelHistory: [W3] })
}

// The two ways to erase data, exactly as the buttons call them.
const WAYS = [
  ['Clear Your Data', async () => (await import('@store/useAppStore')).useAppStore.getState().clearIDB()],
  [
    'Clear Your Data with the passcode',
    async () => (await import('@store/useAppStore')).useAppStore.getState().clearIDB({ alsoClearPasscode: true }),
  ],
  ['forgotten passcode', async (app) => app.gate.resetPasscode()],
]

describe.each(WAYS)('%s', (_, erase) => {
  beforeEach(() => void vi.stubGlobal('window', { location: { reload: vi.fn() }, localStorage }))

  async function expectErased() {
    const app = await open()
    await app.legacy.migrateIfNeeded()
    expect(Object.keys(readLocalStorage()).filter((key) => key in PERSONAL)).toEqual([])
    expect(readLocalStorage()).toMatchObject(NOT_PERSONAL)
    expect(await app.kv.keys()).toEqual([])
    expect((await wheels(app)) ?? []).toEqual([])
    expect(await marker(app)).toBeNull()
  }

  it('removes all plaintext, keeps other keys and imports nothing afterwards', async () => {
    const app = await open()
    await addPlaintext(app)
    await erase(app)
    await expectErased()
  })

  it('stops an open quiz from bringing its history back', async () => {
    const app = await open()
    await addPlaintext(app)
    const { default: quiz } = await import('@activity/quiz/useQuizStore')
    await quiz.getState().hydrate()
    expect(quiz.getState().playCount).toBe(4)
    await erase(app)
    expect(quiz.getState()).toMatchObject({ playCount: 0, history: [], scores: {} })
    await quiz.getState().setOptIn(true) // any later change saves the whole record
    expect(readLocalStorage()).not.toHaveProperty('ummi-quiz')
    expect(await app.quiz.loadQuiz()).toEqual({ playCount: 0, history: [], scores: {}, optIn: true })
  })

  it('can be finished by erasing again if the browser dies part way', async () => {
    let writes = 0
    for (let died = true; died; writes += 1) {
      vi.stubGlobal('indexedDB', new IDBFactory())
      localStorage.clear()
      const app = await open()
      await addPlaintext(app)
      died = await dieAfter(writes, () => erase(app))
      const next = await open()
      await erase(next)
      await expectErased()
    }
    expect(writes).toBeGreaterThan(3)
  })
})

// If this fails, you added a place that writes to localStorage. If the data is personal, encrypt it
// (see AGENTS.md) or add its key to plaintextData.js. Then add it to the right list here.
describe('every place that writes to localStorage', () => {
  const PERSONAL_WRITERS = []
  const OTHER_WRITERS = [
    "components/activity/cookieConsent/CookieConsent.jsx: 'cookieConsent'",
    "components/activity/cookieConsent/CookieConsent.jsx: 'cookieConsentDate'",
    'store/useThemeStore.js: THEME_KEY',
    'utils/passkeys.js: MADE_BEFORE', // a random passkey id
    'store/useGameStore.js: ummi-game-store', // game settings, in idb-keyval
    'utils/securityGate.js: key', // passcode bookkeeping, removed by resetPasscode()
  ]
  // The app does not load these files. Check them for personal data before using them again.
  const UNUSED_WRITERS = [
    "components/activity/password/PasswordOptionalSetup.jsx: 'passwordHint'",
    'components/ui/CheckboxFilterFavourites/CheckboxFilterFavourites.jsx: storageKey',
    'components/ui/buttons/ButtonFontSize.jsx: storageKeyBaseFontSize',
    'components/ui/checkboxes/FilterFavourites.jsx: storageKey',
    'components/ui/favourite/Favourite.jsx: `favourite-${id}`',
    'data/localStore.js: `${which}-${id}`',
    'data/updateStorage.js: `${which}-${id}`',
    "js/security/secureStorage.js: 'password-hint'",
    'store/useAuthStore.js: auth-storage',
    'store/useDrinkLogStore.js: drink-log-store',
    'store/usePasscodeStore.js: ummi-passcode',
    'store/usePasscodeStore.js: ummi',
    'store/usePlannerStore.js: future-planner-store',
  ]

  it('is listed here', () => {
    const found = new Set()
    for (const name of readdirSync('src', { recursive: true })) {
      if (!/\.jsx?$/.test(name) || name.includes('__tests__')) continue
      const code = readFileSync(join('src', name), 'utf8').replace(/^\s*(\/\/|\*).*$/gm, '')
      for (const [, key] of code.matchAll(/localStorage\.setItem\(\s*([^,]+),/g)) found.add(`${name}: ${key}`)
      if (!code.includes('zustand/middleware')) continue
      for (const [, key] of code.matchAll(/^\s*name:\s*['"]([^'"]+)['"],/gm)) found.add(`${name}: ${key}`)
    }
    expect([...found].sort()).toEqual([...PERSONAL_WRITERS, ...OTHER_WRITERS, ...UNUSED_WRITERS].sort())
  })

  it('is cleared if it is personal', () => {
    for (const writer of PERSONAL_WRITERS) expect(isPersonalKey(writer.split(': ')[1])).toBe(true)
  })
})
