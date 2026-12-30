/** Whole days, hours, minutes and seconds since a date, each as its own total. Null without a date. */
export const elapsedSince = (start, now = Date.now()) => {
  if (!start) return null
  const seconds = Math.floor((now - new Date(start).getTime()) / 1000)
  return {
    days: Math.floor(seconds / 86_400),
    hours: Math.floor(seconds / 3600),
    minutes: Math.floor(seconds / 60),
    seconds,
  }
}
