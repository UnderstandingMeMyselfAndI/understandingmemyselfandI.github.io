// Zustand slice: view mode, entries, people, draft and auto-save status.

import { create } from 'zustand'
import * as storage from '@utils/smallWinsStorage'
import { debounce } from '@utils/debounce'
import { AUTOSAVE_DEBOUNCE_MS, AUTO_PRUNE_EMPTY_DRAFT, LIMITS } from '@data/dataSmallWins.js'
import { todayIso } from '@utils/formatSmallWinDate'
import { schedulePasscodeReminder, cancelPasscodeReminder } from '@utils/passcodeReminder'
function mergeEntry(list, entry) {
  const idx = list.findIndex((e) => e.id === entry.id)
  if (idx === -1) return [entry, ...list]
  const next = list.slice()
  next[idx] = entry
  return next
}

function mergePerson(list, person) {
  const key = storage.nameKey(person.name)
  const idx = list.findIndex((p) => storage.nameKey(p.name) === key)
  if (idx === -1) return [person, ...list]
  const next = list.slice()
  next[idx] = person
  return next
}

function isEmptyDraft(draft) {
  if (!draft) return true
  return !draft.title.trim() && !draft.description.trim() && (draft.whoWith || []).length === 0
}

function byDateDesc(a, b) {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1
  return (b.modifiedAt || 0) - (a.modifiedAt || 0)
}

export function filterEntries(entries, query) {
  const q = query.trim().toLowerCase()
  if (!q) return entries
  return entries.filter((entry) => {
    if (entry.title.toLowerCase().includes(q)) return true
    if (entry.description.toLowerCase().includes(q)) return true
    return (entry.whoWith || []).some((name) => name.toLowerCase().includes(q))
  })
}

export function sortEntries(entries) {
  return entries.slice().sort(byDateDesc)
}

const INITIAL = {
  status: 'idle',
  error: null,
  entries: [],
  people: [],
  view: 'overview',
  tab: 'wins',
  selectedId: null,
  draft: null,
  baseline: null,
  saveStatus: 'idle',
  query: '',
  page: 1,
  busy: false,
  editorMode: null, // 'create' | 'edit' | null
}

// Nudge the user to set a passcode, once per day, only after a
// genuinely meaningful write.
function remindAboutPasscode(saved) {
  if (!isEmptyDraft(saved)) schedulePasscodeReminder()
}

export const useSmallWinsStore = create((set, get) => {
  const flushSave = async () => {
    const { draft } = get()
    if (!draft) return

    set({ saveStatus: 'saving' })
    try {
      const saved = await storage.saveEntry(draft)
      set((state) => {
        const baseline = state.draft?.id === saved.id ? saved : state.baseline
        // Something was typed during the save. Keep it: its own save is already on the way.
        if (state.draft !== draft) return { baseline, error: null }
        return {
          entries: sortEntries(mergeEntry(state.entries, saved)),
          draft: saved,
          baseline,
          saveStatus: 'saved',
          error: null,
        }
      })
      remindAboutPasscode(saved)
    } catch (err) {
      set({ saveStatus: 'error', error: String(err?.message || err) })
    }
  }

  let autosave = Promise.resolve()
  const scheduleSave = debounce(() => {
    autosave = flushSave()
  }, AUTOSAVE_DEBOUNCE_MS)

  return {
    ...INITIAL,

    init: async () => {
      if (get().status === 'ready') return  
      if (get().status === 'loading') return
      set({ status: 'loading', error: null })
      try {
        const [entries, people] = await Promise.all([storage.listEntries(), storage.listPeople()])
        set({ entries, people, status: 'ready' })
      } catch (err) {
        set({ status: 'error', error: String(err?.message || err) })
      }
    },

    refresh: async () => {
      try {
        const [entries, people] = await Promise.all([storage.listEntries(), storage.listPeople()])
        set({ entries, people, status: 'ready', error: null })
      } catch (err) {
        set({ error: String(err?.message || err) })
      }
    },

    reset: () => {
      scheduleSave.cancel()
      set({ ...INITIAL })
    },

    setTab: (tab) => set({ tab }),
    setQuery: (query) => set({ query, page: 1 }),
    setPage: (page) => set({ page }),
    setSaveStatus: (saveStatus) => set({ saveStatus }),

    openCreate: async () => {
      set({ busy: true, error: null })
      try {
        const entry = await storage.createEntry({ date: todayIso() })
        set((state) => ({
          entries: sortEntries(mergeEntry(state.entries, entry)),
          selectedId: entry.id,
          draft: entry,
          baseline: entry,
          view: 'editor',
          editorMode: 'create',
          saveStatus: 'idle',
          busy: false,
        }))
        return entry.id
      } catch (err) {
        set({ busy: false, error: String(err?.message || err) })
        return null
      }
    },

    openEntry: (id) => {
      const entry = get().entries.find((e) => e.id === id)
      if (!entry) return
      set({
        selectedId: id,
        draft: { ...entry },
        baseline: entry,
        view: 'editor',
        editorMode: 'edit',
        saveStatus: 'idle',
      })
    },

    updateDraft: (patch) => {
      const { draft } = get()
      if (!draft) return
      const next = { ...draft, ...patch }
      set((state) => ({
        draft: next,
        entries: sortEntries(mergeEntry(state.entries, next)),
        saveStatus: 'saving',
      }))
      cancelPasscodeReminder()
      scheduleSave()
    },

    addWhoWith: async (rawName) => {
      const { draft } = get()
      if (!draft) return

      const display = storage.normaliseName(rawName)
      if (!display) return

      const key = storage.nameKey(display)
      const already = (draft.whoWith || []).some((n) => storage.nameKey(n) === key)
      if (already) return
      if ((draft.whoWith || []).length >= LIMITS.whoWithMax) return

      get().updateDraft({ whoWith: [...(draft.whoWith || []), display] })

      try {
        const person = await storage.upsertPerson(display)
        if (person) set((state) => ({ people: mergePerson(state.people, person) }))
      } catch {
        /* A failed people write must not lose the entry edit. */
      }
    },

    removeWhoWith: (name) => {
      const { draft } = get()
      if (!draft) return
      const key = storage.nameKey(name)
      get().updateDraft({
        whoWith: (draft.whoWith || []).filter((n) => storage.nameKey(n) !== key),
      })
    },

    deleteEntry: async (id) => {
      scheduleSave.cancel()
      await autosave // or it could bring the deleted win back
      try {
        await storage.deleteEntry(id)
        set((state) => ({
          entries: state.entries.filter((e) => e.id !== id),
          view: 'overview',
          editorMode: null,
          draft: null,
          baseline: null,
          selectedId: null,
          saveStatus: 'idle',
        }))
      } catch (err) {
        set({ error: String(err?.message || err) })
      }
    },

    /** Saves and closes. Returns false, and stays open, if the win could not be saved. */
    requestClose: () => get().saveAndClose(),
    closeSession: async () => {
      const saved = await get().saveAndClose()
      if (!saved) {
        // Don't clear decrypted state if the draft didn't make it to disk.
        // The user can retry close, or we can prompt.
        throw new Error('Could not save before closing.')
      }
      

    },
    saveAndClose: async () => {
      scheduleSave.cancel()
      await autosave // or an older version could be written after this one

      const { draft } = get()
      if (draft) {
        try {
          const saved = await storage.saveEntry(draft)
          set((state) => ({ entries: sortEntries(mergeEntry(state.entries, saved)) }))
          remindAboutPasscode(saved)
        } catch (err) {
          set({ error: String(err?.message || err), saveStatus: 'error' })
          return false
        }

        if (AUTO_PRUNE_EMPTY_DRAFT && isEmptyDraft(draft)) {
          try {
            await storage.deleteEntry(draft.id)
            set((state) => ({ entries: state.entries.filter((e) => e.id !== draft.id) }))
          } catch {
            /* ignore */
          }
        }
      }

      set({
        view: 'overview',
        editorMode: null,
        draft: null,
        baseline: null,
        selectedId: null,
        saveStatus: 'idle',
      })
      return true
    },

    discardAndClose: async () => {
      scheduleSave.cancel()
      const { draft, baseline } = get()

      if (draft && AUTO_PRUNE_EMPTY_DRAFT && isEmptyDraft(draft)) {
        try {
          await storage.deleteEntry(draft.id)
          set((state) => ({ entries: state.entries.filter((e) => e.id !== draft.id) }))
        } catch {
          /* ignore */
        }
      } else if (draft && baseline && draft.id === baseline.id) {
        set((state) => ({ entries: sortEntries(mergeEntry(state.entries, baseline)) }))
      }

      set({
        view: 'overview',
        editorMode: null,
        draft: null,
        baseline: null,
        selectedId: null,
        saveStatus: 'idle',
      })
    },
  }
})

export default useSmallWinsStore
