import { create } from 'zustand'
import applyTheme, { THEME_KEY, readTheme } from '@components/theme/applyTheme'

// Kept in localStorage rather than useAppStore, because it is needed before the first paint.
const useThemeStore = create((set) => ({
  theme: readTheme(),
  setTheme: (theme) => {
    applyTheme(theme)
    set({ theme })
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      /* storage is blocked, so the choice lasts until the app closes */
    }
  },
}))

export { useThemeStore }
