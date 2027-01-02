// Encrypted personal data store. Sensitive fields only.
// Hydrates from ummi-db/settings/app after vault unlock.

import { create } from 'zustand'
import data from '@data/tools'
import { loadApp, saveApp } from '@utils/settingsStorage'
import { offerSecurity } from '@utils/securityOffer'

const DEFAULTS = {
  // Tools
  userToolIDs: [],
  yourToolsEnabled: true,
  toolboxFilterEnabled: true,
  filterTools: false,
  myToolsHome: false, // open the app on the saved tools
  toolsEnabled: true,
  

  // Wheel of Life
  wheelHistory: [],
  rememberWheels: false,
  wheelOfLifeEnabled: true,

  // SOS
  sosToolIDs: [],
  sosFeatureIDs: [],
  sosContacts: [], // { id, name, phone }

  // Feature flags (personal choices about which features to use)
  daysCounterEnabled: true,
  quizEnabled: true,
  unitsCalculatorEnabled: true,
}

const INITIAL = {
  status: 'idle',
  error: null,
  hydrated: false,
  ...DEFAULTS,
}

const PERSISTED_FIELDS = Object.keys(DEFAULTS)

function pickPersisted(state) {
  const out = {}
  for (const k of PERSISTED_FIELDS) out[k] = state[k]
  return out
}

// Someone may have saved a tool that has since been taken out of the app.
const TOOL_IDS = new Set(data.tools.nodes.map(({ id }) => id))
const existingTools = (ids = []) => ids.filter((id) => TOOL_IDS.has(id))

const toggled = (ids, id) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id])

export const usePrivateStore = create((set, get) => {
  const persist = async () => {
    try {
      await saveApp(pickPersisted(get()))
    } catch (err) {
      console.error('[usePrivateStore] persist failed:', err)
    }
  }

  const update = (patch) => {
    set(patch)
    persist()
  }

  return {
    ...INITIAL,

    hydrate: async () => {
      if (get().status === 'loading') return
      set({ status: 'loading', error: null })
      try {
        const app = (await loadApp()) ?? DEFAULTS
        const userToolIDs = existingTools(app.userToolIDs)
        set((s) => ({
          ...s,
          ...DEFAULTS,
          ...app,
          userToolIDs,
          sosToolIDs: existingTools(app.sosToolIDs),
          filterTools: Boolean(app.myToolsHome && userToolIDs.length),
          status: 'ready',
          hydrated: true,
        }))
      } catch (err) {
        set({ status: 'error', error: String(err?.message || err) })
      }
    },

    reset: () => set({ ...INITIAL }),

    // --- Tools -----------------------------------------------------------
    setFilterTools: (v) => update({ filterTools: v }),
    setMyToolsHome: (v) => update({ myToolsHome: v }),
    setToolIDs: (ids) => update({ userToolIDs: ids }),
    addTool: (id) => {
      if (get().userToolIDs.includes(id)) return
      update({ userToolIDs: [...get().userToolIDs, id] })
    },
    removeTool: (id) => {
      update({ userToolIDs: get().userToolIDs.filter((t) => t !== id) })
    },
    getActiveToolIDs: () => get().userToolIDs,
    enableYourTools: (v) => update({ yourToolsEnabled: v }),
    enableToolboxFilter: (v) => update({ toolboxFilterEnabled: v }),
    enableTools: (v) => update({ toolsEnabled: v }),

    // --- Wheel of Life ---------------------------------------------------

    setRememberWheels: (v) => update({ rememberWheels: v }),
    enableWheelOfLife: (v) => update({ wheelOfLifeEnabled: v }),
    saveWheelEntry: (entry) => {
      update({
        wheelHistory: [...get().wheelHistory, { ...entry, date: new Date().toISOString() }],
      })
      offerSecurity()
    },
    removeWheelEntry: (index) => {
      update({ wheelHistory: get().wheelHistory.filter((_, i) => i !== index) })
    },
    clearWheelHistory: () => update({ wheelHistory: [] }),

    // --- SOS ---------------------------------------------------------------
    toggleSosTool: (id) => update({ sosToolIDs: toggled(get().sosToolIDs, id) }),
    toggleSosFeature: (id) => update({ sosFeatureIDs: toggled(get().sosFeatureIDs, id) }),
    saveSosContact: (contact) => {
      const contacts = get().sosContacts
      const exists = contacts.some(({ id }) => id === contact.id)
      update({
        sosContacts: exists ? contacts.map((c) => (c.id === contact.id ? contact : c)) : [...contacts, contact],
      })
      offerSecurity()
    },
    removeSosContact: (id) => update({ sosContacts: get().sosContacts.filter((c) => c.id !== id) }),

    // --- Feature flags ---------------------------------------------------

    enableDaysCounter: (v) => update({ daysCounterEnabled: v }),
    enableQuiz: (v) => update({ quizEnabled: v }),
    enableUnitsCalculator: (v) => update({ unitsCalculatorEnabled: v }),
  }
})

export default usePrivateStore
