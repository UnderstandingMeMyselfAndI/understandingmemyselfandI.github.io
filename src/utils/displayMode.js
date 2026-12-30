// How an installed copy can be shown. The manifest asks for fullscreen, and a device that
// does not support that falls back to one of the others.
const INSTALLED_MODES = ["fullscreen", "standalone", "minimal-ui", "window-controls-overlay"]

/** True when Ummi was opened from its icon on the device, not in a browser tab. */
export const runsInstalled = () =>
  navigator.standalone === true || INSTALLED_MODES.some((mode) => window.matchMedia(`(display-mode: ${mode})`).matches)
