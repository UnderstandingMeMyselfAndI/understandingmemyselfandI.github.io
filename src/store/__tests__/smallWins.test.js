import { beforeEach, expect, it, vi } from 'vitest'
import * as storage from '@utils/smallWinsStorage'
import { useSmallWinsStore } from '@store/useSmallWinsStore'

const slow = vi.hoisted(() => ({ nextSave: null, fail: false }))
vi.mock('@utils/smallWinsStorage', async (original) => {
  const real = await original()
  return {
    ...real,
    saveEntry: async (entry) => {
      const wait = slow.nextSave
      slow.nextSave = null
      await wait
      if (slow.fail) throw new Error('Disk full')
      return real.saveEntry(entry)
    },
  }
})

const app = () => useSmallWinsStore.getState()
const titles = async () => (await storage.listEntries()).map((entry) => entry.title)

/** Types a title and waits until its autosave has started, then holds that save until released. */
async function typeAndHoldAutosave(title) {
  let release
  slow.nextSave = new Promise((resolve) => (release = resolve))
  app().updateDraft({ title })
  await vi.waitFor(() => expect(slow.nextSave).toBeNull(), { timeout: 2000 })
  return release
}

beforeEach(async () => {
  slow.fail = false
  app().reset()
  await app().openCreate()
})

it('Done saves what was typed a moment ago', async () => {
  app().updateDraft({ title: 'Made my bed' })
  expect(await app().requestClose()).toBe(true)
  expect(app().view).toBe('overview')
  expect(await titles()).toContain('Made my bed')
})

it('Done keeps the newest text when an older version is still saving', async () => {
  const release = await typeAndHoldAutosave('Older')
  app().updateDraft({ title: 'Older and newest' })
  const closed = app().requestClose()
  release()
  expect(await closed).toBe(true)
  expect(await titles()).toContain('Older and newest')
  expect(app().entries.map((entry) => entry.title)).toContain('Older and newest')
})

it('text typed during an autosave stays in the editor', async () => {
  const release = await typeAndHoldAutosave('First')
  app().updateDraft({ title: 'First and second' })
  release()
  await vi.waitFor(() => expect(app().baseline.title).toBe('First'))
  expect(app().draft.title).toBe('First and second')
})

it('a win deleted during an autosave stays deleted', async () => {
  const release = await typeAndHoldAutosave('Delete me')
  const deleted = app().deleteEntry(app().draft.id)
  release()
  await deleted
  expect(await titles()).not.toContain('Delete me')
  expect(app().entries.map((entry) => entry.title)).not.toContain('Delete me')
})

it('Done stays open if the win cannot be saved', async () => {
  app().updateDraft({ title: 'Not lost' })
  slow.fail = true
  expect(await app().requestClose()).toBe(false)
  expect(app().draft.title).toBe('Not lost')
  expect(app().saveStatus).toBe('error')
})
