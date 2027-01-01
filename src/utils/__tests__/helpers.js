import { IDBFactory } from 'fake-indexeddb'
import { vi } from 'vitest'

export const PIN = '246810'
export const OTHER_PIN = '135790'
export const WIN = {
  title: 'Café with Zoë 🎉',
  description: 'Thirty days sober. Très fier 💜',
  whoWith: ['Zoë', 'André'],
}
export const SETTINGS = {
  wheelHistory: [{ health: 7 }],
  sosContacts: [{ id: 'a', name: 'Zoë', phone: '+44 7700 900123' }],
}
export const COUNTERS = [
  { id: 1764547200001, selectedDate: '2026-11-24T08:30', label: 'No drinks 🌱', dailyCost: 12.75 },
  { id: 1764547200002, selectedDate: null, label: '', dailyCost: 0 },
]

export const UNITS = {
  days: { '2026-11-25': { drinks: [{ id: 'a', label: 'Zoë wine', type: 'custom', volume: 175, abv: 12.5, count: 2 }] } },
  custom: [{ id: 'b', label: 'Zoë wine', type: 'custom', volume: 175, abv: 12.5 }],
  plan: { per: 'week', amount: 41.5, reduceBy: 1.5, every: 3, unit: 'week', goal: 40, from: '2026-11-26', paused: false },
  targets: [{ from: '2026-11-26', units: 41.5, per: 'week' }],
  warningAgreedAt: '2026-11-25T10:00:00.000Z',
}
export const QUIZ = {
  playCount: 2,
  scores: { easy: 11 },
  history: [{ level: 'easy', score: 11, total: 15, accuracy: 73, date: '2026-11-24T08:30:00.000Z' }],
  optIn: true,
}

/** Loads the app's modules fresh, as a page load does. Stored data is kept. */
export async function openApp() {
  vi.resetModules()
  const [gate, wins, settings, counters, units, quiz, recovery, db, crypto] = await Promise.all([
    import('../securityGate'),
    import('../smallWinsStorage'),
    import('../settingsStorage'),
    import('../daysCounterStorage'),
    import('../unitsStorage'),
    import('../quizStorage'),
    import('../recoveryStorage'),
    import('../db'),
    import('../crypto'),
  ])
  return { gate, wins, settings, counters, units, quiz, recovery, db, crypto }
}

/** Puts one record in every place that holds personal data. */
export async function addPersonalData(app, win = WIN) {
  const blank = await app.wins.createEntry({ date: '2026-12-01' })
  const entry = await app.wins.saveEntry({ ...blank, ...win })
  await app.wins.upsertPerson('Zoë')
  await app.settings.saveApp(SETTINGS)
  await app.counters.saveCounters(COUNTERS)
  await app.units.saveUnits(UNITS)
  await app.quiz.updateQuiz(() => QUIZ)
  return entry
}

export async function readPersonalData(app) {
  const entries = await app.wins.listEntries()
  const people = await app.wins.listPeople()
  return {
    titles: entries.map((entry) => entry.title).sort(),
    descriptions: entries.map((entry) => entry.description).sort(),
    people: people.map((person) => person.name).sort(),
    settings: await app.settings.loadApp(),
    counters: await app.counters.loadCounters(),
    units: await app.units.loadUnits(),
    quiz: await app.quiz.loadQuiz(),
  }
}

/** Every record in every store, exactly as saved on the device. */
export async function rawStores(app) {
  const db = await app.db.openDb()
  const stores = {}
  for (const name of db.objectStoreNames) {
    stores[name] = await app.db.withStore(name, 'readonly', (store) => app.db.promisify(store.getAll()))
  }
  return stores
}

export function readLocalStorage() {
  return Object.fromEntries(
    Array.from({ length: localStorage.length }, (_, i) => [localStorage.key(i), localStorage.getItem(localStorage.key(i))]),
  )
}

/** Changes a record so that no key can open it. */
export async function damage(app, storeName, record) {
  await app.db.withStore(storeName, 'readwrite', (store) =>
    app.db.promisify(store.put({ ...record, payload: { v: 1, iv: 'AAAAAAAAAAAAAAAA', ct: 'AAAA' } })),
  )
}

/** From now on the browser refuses to save, as when storage is full. `refuse` picks which writes, counted from 1. */
export function refuseWrites(refuse = () => true) {
  let count = 0
  const put = IDBObjectStore.prototype.put
  vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (...args) {
    count += 1
    if (refuse(count, this.name)) throw new DOMException('Storage is full', 'QuotaExceededError')
    return put.apply(this, args)
  })
}

/**
 * Runs an action and returns what was on the device at the start and after every
 * write to localStorage or the database. Each is a moment the tab could close.
 */
export async function recordDisk(app, action) {
  const disk = new Map(
    Object.entries(await rawStores(app)).map(([name, records]) => [
      name,
      new Map(records.map((record) => [record.id ?? record.key, record])),
    ]),
  )
  const states = []
  const record = () =>
    states.push(
      structuredClone({
        local: readLocalStorage(),
        stores: Object.fromEntries([...disk].map(([name, records]) => [name, [...records.values()]])),
      }),
    )
  record()

  const waiting = new Map()
  const onCommit = (store, change) => {
    if (store.transaction.db.name !== 'ummi-db') return
    if (!waiting.has(store.transaction)) {
      waiting.set(store.transaction, [])
      store.transaction.addEventListener('complete', () => {
        waiting.get(store.transaction).forEach((apply) => apply())
        record()
      })
    }
    waiting.get(store.transaction).push(change)
  }
  const spy = (method, change) => {
    const original = IDBObjectStore.prototype[method]
    vi.spyOn(IDBObjectStore.prototype, method).mockImplementation(function (...args) {
      const request = original.apply(this, args)
      onCommit(this, () => change(disk.get(this.name), ...args))
      return request
    })
  }
  spy('put', (records, value) => records.set(value.id ?? value.key, value))
  spy('delete', (records, key) => records.delete(key))
  spy('clear', (records) => records.clear())
  for (const method of ['setItem', 'removeItem']) {
    const original = localStorage[method]
    localStorage[method] = (...args) => {
      original(...args)
      record()
    }
  }
  await action()
  vi.restoreAllMocks()
  return [...states] // a copy, because restarting the app writes to localStorage too
}

/** Starts the app on a device that holds exactly this state. */
export async function openAppFrom({ local, stores }) {
  vi.stubGlobal('indexedDB', new IDBFactory())
  localStorage.clear()
  Object.entries(local).forEach(([key, value]) => localStorage.setItem(key, value))
  const app = await openApp()
  for (const [name, records] of Object.entries(stores)) {
    await app.db.withStore(name, 'readwrite', (store) => records.forEach((item) => store.put(item)))
  }
  return app
}

/** Unlocks with whichever passcode works, if one is set. */
export async function unlockAny(app, ...pins) {
  if (!app.gate.hasPasscode()) return true
  for (const pin of pins) if (await app.gate.unlock(pin)) return true
  return false
}
