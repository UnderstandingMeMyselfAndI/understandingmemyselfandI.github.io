// Helper to apply changes to the DOM
export const applyAccessibilitySettings = (theme, scale) => {
  const root = document.documentElement

  // 1. Apply Theme Class
  root.classList.remove('light', 'dark', 'system', 'high-contrast')
  root.classList.add(theme)

  // 2. Apply Font Scaling
  // 100% scale = 16px (default)
  root.style.fontSize = `${(scale / 100) * 16}px`
}
export const hashCode = (str) => {
  let hash = 0
  // const length = outputLength < 5 ? 5 : outputLength

  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0
  }
  return (hash >>> 0).toString(36)
}

export const inRange = (value, min, max) => {
  return value >= min && value <= max
}
export const isNumeric = (value) => {
  return !isNaN(parseFloat(value)) && isFinite(value)
}
export const arrowSVG = () => {
  return '<svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 0 24 24" width="16px" fill="#ffffff"><path d="M0 0h24v24H0V0z" fill="none" /><path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8-8-8z" /></svg>'
}

export const debounce = (callback, delay) => {
  let timeoutId

  return function (...args) {
    // Clear the previous timeout
    clearTimeout(timeoutId)

    // Set a new timeout
    timeoutId = setTimeout(() => {
      callback.apply(this, args)
    }, delay)
  }
}

export const isColorLight = (rgbString) => {
  // Extract numbers from rgb(...) or rgba(...)
  if (rgbString) {
    const rgb = rgbString.match(/\d+/g).map(Number)
    const [r, g, b] = rgb

    // Calculate perceived brightness (simple luminance formula)
    const brightness = (r * 299 + g * 587 + b * 114) / 1000

    // You can adjust the threshold (128 is a common choice)
    return brightness > 128
  } else {
    return true
  }
}
export const isNull = (o) => {
  return o === null
}
export const isUndefined = (o) => {
  return o === undefined
}
export const isSet = (o) => {
  if (o === 0) return true
  return !!o
}
export const isEmpty = (value) => {
  return value === null || value === undefined || value === ''
}
export function isOdd(number) {
  // Handle non-numeric input
  if (typeof number !== 'number' || isNaN(number)) {
    return false
  }

  // Handle floating point numbers
  if (!Number.isInteger(number)) {
    return false
  }

  return number % 2 !== 0
}
export const getElementPageOffsetTop = (element) => {
  return window.pageYOffset + element.getBoundingClientRect().top
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(value, max))
}

export function extractYouTubeId(url) {
  if (!url) return null

  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
  const match = url.match(regExp)

  return match && match[2].length === 11 ? match[2] : null
}
// export const logGAEvent = (name, params = null) => {
// 	console.trace('logGAEvent called')

// 	if (typeof window.gtag === 'function' && !isEmpty(name)) {
// 	window.gtag('event', name, params)

// 	console.log('>>>>>>>>>>>>>>>>>>log ga event ', name, params)
// 	} else {
// 	console.warn('gtag not available – event not sent:', name)
// 	}
// }

export function setBrowserHistory(url, title) {
  // A console.log can be useful for debugging, but should be removed for production
  //   console.trace('setBrowserHistory url ', url, ' title ', title)
  if (title && typeof title === 'string' && !isEmpty(title.length)) {
    document.title = title
  }

  // Already there, for example after the back button. Pushing again would trap people on the page.
  if (new URL(url, window.location.href).pathname === window.location.pathname) return

  if (history.pushState) {
    window.history.pushState({ page: title }, '', url)
  }
}
/**
 * Run tests for persistent storage API
 *
 * This function checks if the Storage API is supported, if persistent storage is supported,
 * if the app has already been granted persistent storage, and retrieves usage statistics.
 *
 * It logs the results to the console.
 *
 * @returns {Promise<void>} - A promise that resolves when the tests are done.
 */
export async function runPersistentStorageTests() {
  // check if Storage API is supported
  const supported = 'storage' in navigator

  // check if persistent storage is supported
  const persistentStorageSupported = navigator.storage && navigator.storage.persist

  // request persistent storage
  const persist = await navigator.storage.persist()

  // check if app already has persistent storage
  const hasPersistentStorage = await navigator.storage.persisted()

  // get usage statistics
  const { quota, usage, usageDetails } = await navigator.storage.estimate()

  console.log('Storage API supported:', supported)
  console.log('Persistent storage supported:', persistentStorageSupported)
  console.log('Persistent storage granted:', persist)
  console.log('Has persistent storage:', hasPersistentStorage)
  console.log('Storage quota (bytes):', quota)
  console.log('Storage usage (bytes):', usage)
  console.log('Storage usage details:', usageDetails)
}
// Optional: validate if it's a YouTube URL
export function isYouTubeUrl(url) {
  return /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)/.test(url)
}
export function isTouchDevice() {
  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    navigator.msMaxTouchPoints > 0 ||
    window.matchMedia?.('(pointer: coarse)').matches
  )
}
export function smoothScroll() {
  let x = document.querySelectorAll('a[href*="#"]')
  for (let i = 0; i < x.length; i++) {
    x[i].onclick = function () {
      let target = document.querySelector(this.hash)
      target.scrollIntoView({
        behavior: 'smooth',
        alignToTop: true,
        block: 'start',
      })
    }
  }
}

export function sanitizeStringForUrl(input) {
  // Remove non-alphanumeric characters and replace with hyphen
  if (!input || isEmpty(input)) return
  const sanitized = input.replace(/[^\w]/g, '-')

  // Replace consecutive hyphens with a single hyphen
  const singleHyphen = sanitized.replace(/-{2,}/g, '-')

  // Remove leading and trailing hyphens
  const trimmed = singleHyphen.trim()

  return trimmed.toLowerCase()
}
// Helper to get current path segments
export function getUrlPathSegments() {
  // Remove leading/trailing slashes and split
  const path = location.pathname.replace(/^\/+|\/+$/g, '')
  return path ? path.split('/') : []
  // return location.pathname.split('/');
}

export const checkAssetsLoaded = () => {
  // Detect if app failed to initialize properly - if not force clean and new service worker registration
  // Check if a key component/function exists
  if (typeof window.MyApp === 'undefined' && !document.getElementById('app-root')) {
    // After 5 seconds, if app isn't ready, force clean everything
    setTimeout(() => {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations().then((registrations) => {
          registrations.forEach((reg) => reg.unregister())

          // Clear all caches
          caches.keys().then((names) => {
            names.forEach((name) => caches.delete(name))
          })

          // Force reload from server
          window.location.reload(true)
        })
      }
    }, 5000)
  }
}
export const isArrayOfStrings = (value) => {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

export const getRand = (max) => {
  return Math.floor(Math.random() * (max - 1 + 1)) + 1
}
/**
 * Number of whole days elapsed between the given date and now.
 *
 * @param {Date|string} startDate   - Date object or ISO‑8601 string of the past date.
 * @returns {number}                - Whole days since that date.
 */
export const daysSince = (startDate) => {
  const start = new Date(startDate).getTime() // milliseconds
  const now = new Date().getTime() // current time in ms
  const diffMs = now - start // millisecond delta

  // 24 h × 60 m × 60 s × 1000 ms
  const msPerDay = 24 * 60 * 60 * 1000

  return Math.floor(diffMs / msPerDay) // integer days
}
/**
 * Percent of the week that has elapsed up to today.
 *
 * @returns {number}  Percentage of the week elapsed (0–100).
 */
export const weekPercentageProgress = () => {
  const today = new Date() // current date/time

  /*  getDay() → 0 (Sunday) … 6 (Saturday)
     Map to 1 (Monday) … 7 (Sunday)   */
  const dayOfWeek = ((today.getDay() + 6) % 7) + 1

  // (day / 7) * 100  → integer percentage
  return Math.floor((dayOfWeek / 7) * 100)
}

Date.prototype.isLeapYear = function () {
  const y = this.getFullYear()
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
}
/**
 * Percentage of the month that has passed up to today.
 *
 * @returns {number}  0‑100 integer percentage
 */
export const monthPercentageProgress = () => {
  const now = new Date()

  // getMonth() → 0 (Jan) … 11 (Dec)
  const monthIndex = now.getMonth() // 0‑based month

  // getDate() → 1‑based day of month
  const day = now.getDate() // 1‑based

  // total days in the current month
  const totalInMonth = new Date(now.getFullYear(), monthIndex + 1, 0).getDate() // day 0 of next month => last day of this month

  return Math.floor((day / totalInMonth) * 100)
}

/**
 * Percentage of the year that has passed up to today.
 *
 * @returns {number}  0‑100 integer percentage
 */
export const yearPercentageProgress = () => {
  const now = new Date()

  // day of year (1‑based)
  const dayOfYear = now.getMonth() * 31 + now.getDate() // rough; better use
  // Use a helper to count days from Jan 1
  const startOfYear = new Date(now.getFullYear(), 0, 1)
  const diffMs = now.getTime() - startOfYear.getTime()
  const msPerDay = 24 * 60 * 60 * 1000
  const day = Math.floor(diffMs / msPerDay) + 1 // 1‑based

  const totalInYear = now.isLeapYear() ? 366 : 365

  return Math.floor((day / totalInYear) * 100)
}

export default {
  clamp,
  isArrayOfStrings,
  isSet,
  isUndefined,
  isNull,
  inRange,
  isNumeric,
  isEmpty,
  isOdd,
  isTouchDevice,
  isColorLight,
  arrowSVG,
  debounce,
  hashCode,
  getElementPageOffsetTop,
  extractYouTubeId,
  isYouTubeUrl,
  sanitizeStringForUrl,
  getUrlPathSegments,
  setBrowserHistory,
  smoothScroll,
  runPersistentStorageTests,
  applyAccessibilitySettings,
  getRand,
  daysSince,
  weekPercentageProgress,
  monthPercentageProgress,
  yearPercentageProgress,
}
