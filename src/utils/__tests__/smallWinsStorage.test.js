import { expect, it } from 'vitest'
import { COUNTERS, QUIZ, SETTINGS, UNITS, WIN, addPersonalData, openApp, rawStores, readPersonalData } from './helpers'

it('saves an entry and reads it back after a reload', async () => {
  const saved = await addPersonalData(await openApp())
  const app = await openApp()
  expect(await app.wins.getEntry(saved.id)).toMatchObject({ ...WIN, id: saved.id, date: '2026-12-01' })
  expect(await readPersonalData(app)).toEqual({
    titles: [WIN.title],
    descriptions: [WIN.description],
    people: ['Zoë'],
    settings: SETTINGS,
    counters: COUNTERS,
    units: UNITS,
    quiz: QUIZ,
  })
})

it('updates an entry instead of adding a second one', async () => {
  const app = await openApp()
  const saved = await addPersonalData(app)
  await app.wins.saveEntry({ ...saved, title: 'Changed' })
  expect((await app.wins.listEntries()).map((entry) => entry.title)).toEqual(['Changed'])
})

it('lists the newest date first', async () => {
  const app = await openApp()
  for (const date of ['2026-01-02', '2026-03-04', '2026-02-03']) await app.wins.createEntry({ date })
  expect((await app.wins.listEntries()).map((entry) => entry.date)).toEqual(['2026-03-04', '2026-02-03', '2026-01-02'])
})

it('keeps the newest settings when several saves overlap', async () => {
  const { settings } = await openApp()
  // The first is large, so on its own it would finish last.
  const saves = ['x'.repeat(200_000), 'b', 'c', 'newest'].map((value) => settings.saveApp({ value }))
  await Promise.all(saves)
  expect(await settings.loadApp()).toEqual({ value: 'newest' })
})

it('deletes only the chosen entry', async () => {
  const app = await openApp()
  const first = await addPersonalData(app)
  const second = await app.wins.saveEntry({ ...(await app.wins.createEntry()), title: 'Keep me' })
  await app.wins.deleteEntry(first.id)
  expect(await app.wins.getEntry(first.id)).toBeNull()
  expect((await app.wins.listEntries()).map((entry) => entry.id)).toEqual([second.id])
})

it('keeps one record per person, ignoring case and extra spaces', async () => {
  const app = await openApp()
  await app.wins.upsertPerson('Zoë Smith')
  await app.wins.upsertPerson('  zoë   smith ')
  expect(await app.wins.listPeople()).toHaveLength(1)
})

it('deletes everything when asked', async () => {
  const app = await openApp()
  await addPersonalData(app)
  await app.wins.deleteAllData()
  expect(await app.wins.countEntries()).toBe(0)
  expect(await app.wins.listPeople()).toEqual([])
})

it('stores no readable personal text', async () => {
  const app = await openApp()
  await addPersonalData(app)
  const saved = JSON.stringify(await rawStores(app))
  for (const secret of ['Café', 'Zoë', 'André', 'sober', '🎉', 'wheelHistory', 'health', 'No drinks', '2026-11-24', '12.75']) {
    expect(saved).not.toContain(secret)
  }
})

it('leaves only ids, dates and version readable in an entry', async () => {
  const app = await openApp()
  await addPersonalData(app)
  const { smallWinsEntries, smallWinsPeople } = await rawStores(app)
  expect(Object.keys(smallWinsEntries[0]).sort()).toEqual(['createdAt', 'date', 'id', 'modifiedAt', 'payload', 'version'])
  expect(Object.keys(smallWinsPeople[0]).sort()).toEqual(['id', 'payload'])
})
