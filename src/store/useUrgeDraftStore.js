import { create } from 'zustand'

/** An urge on its way from Ride the Wave to the urge log. In memory only, and never saved from here. */
const useUrgeDraftStore = create((set) => ({
  draft: null,
  setDraft: (draft) => set({ draft }),
}))

export default useUrgeDraftStore
