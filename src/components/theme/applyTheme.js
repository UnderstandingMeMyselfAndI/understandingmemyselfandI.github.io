// "full-colour" is the app's original look, and what everyone gets until they choose.
export const THEMES = ['light', 'dark', 'full-colour']
export const DEFAULT_THEME = 'full-colour'

// index.html reads the same key before the app loads, so the page never flashes the wrong theme.
export const THEME_KEY = 'ummi-theme'

const BROWSER_BAR = { light: '#f5f4f9', dark: '#121316', 'full-colour': '#151515' }

export function readTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    return THEMES.includes(saved) ? saved : DEFAULT_THEME
  } catch {
    return DEFAULT_THEME // storage is blocked
  }
}

export default function applyTheme(theme) {
  document.documentElement.dataset.theme = theme
  document.body.classList.toggle('light', theme === 'light')
  document.body.classList.toggle('dark', theme !== 'light')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BROWSER_BAR[theme])
}
