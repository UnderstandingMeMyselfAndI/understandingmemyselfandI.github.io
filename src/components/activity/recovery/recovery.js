import { formatSmallWinDate, toIsoDate } from '@utils/formatSmallWinDate'

const pad = (n) => String(n).padStart(2, '0')

/** Local date and time as 'YYYY-MM-DDTHH:mm', which is also what a datetime-local field uses. */
export const localDateTime = (date = new Date()) =>
  `${toIsoDate(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`

/** 'Today, 14:05' */
export const sayWhen = (at) => `${formatSmallWinDate(at.slice(0, 10))}, ${at.slice(11, 16)}`

/** Adds an item, or replaces the one with the same id. */
export const withItem = (list, item) =>
  list.some(({ id }) => id === item.id) ? list.map((old) => (old.id === item.id ? item : old)) : [...list, item]

export const withoutItem = (list, id) => list.filter((item) => item.id !== id)

// --- Urge log ----------------------------------------------------------------

export const PATTERNS_FROM = 3 // urges, before anything is counted

const partOfDay = (at) => {
  const hour = Number(at.slice(11, 13))
  if (hour < 5) return 'night'
  if (hour < 12) return 'morning'
  if (hour < 17) return 'afternoon'
  return hour < 22 ? 'evening' : 'night'
}

const tally = (values) => {
  const counts = new Map()
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1)
  return [...counts].map(([id, count]) => ({ id, count })).sort((a, b) => b.count - a.count)
}

/** Counts only. It never says what someone should do. */
export function patternsIn(entries) {
  const rated = entries.filter(({ after }) => after)
  return {
    triggers: tally(entries.flatMap(({ triggers }) => triggers)).slice(0, 5),
    times: tally(entries.map(({ at }) => partOfDay(at))),
    rated: rated.length,
    eased: rated.filter(({ strength, after }) => after < strength).length,
  }
}

// --- Good things to do -------------------------------------------------------

/** What the person said helped, most often first. */
export const helpedIn = (items) =>
  tally(items.filter(({ felt }) => felt === 'better').map(({ text }) => text))
    .slice(0, 5)
    .map(({ id }) => id)
