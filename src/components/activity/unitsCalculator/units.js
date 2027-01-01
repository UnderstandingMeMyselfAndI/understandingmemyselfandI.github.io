// The sums behind the Units Calculator and tracker, and comparing what was logged with the person's own targets.

import { UNITS_STRINGS } from '@data/dataUnits'
import { formatSmallWinDate, fromIsoDate, toIsoDate } from '@utils/formatSmallWinDate'

/** UK units: volume in ml x ABV % / 1000. */
export const unitsIn = ({ volume, abv, count = 1 }) => (volume * abv * count) / 1000

export const formatUnits = (units) => String(Number(units.toFixed(1)))
export const inWords = (units) => `${formatUnits(units)} ${formatUnits(units) === '1' ? 'unit' : 'units'}`

/** A target in words, such as "7 units a day". */
export const perText = ({ units, per }) =>
  `${inWords(units)} ${per === 'week' ? UNITS_STRINGS.plan.eachWeek : UNITS_STRINGS.plan.eachDay}`

export function addDays(iso, days) {
  const date = fromIsoDate(iso)
  date.setDate(date.getDate() + days)
  return toIsoDate(date)
}

// Through UTC, because a day on which the clocks change is not 24 hours.
const dayNumber = (iso) => Date.parse(`${iso}T00:00:00Z`) / 86_400_000
export const daysBetween = (from, to) => dayNumber(to) - dayNumber(from)

/** A date that cannot be mistaken, without "Today" or "Mon". */
export const plainDate = (iso) =>
  fromIsoDate(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })

/** Such as Today, Yesterday, Mon or 11 Jan. */
export const shortDate = (iso) => formatSmallWinDate(iso, new Date(), true)

/** Such as 11 Jan. */
export const dayMonth = (iso) => fromIsoDate(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })

/** Reads what someone typed, also with a decimal comma. Returns null if it is not a number. */
export function readNumber(text) {
  const clean = String(text).trim().replace(',', '.')
  return /^(\d+\.?\d*|\.\d+)$/.test(clean) ? Number(clean) : null
}

export const isLogged = (day) => Boolean(day && (day.none || day.drinks.length > 0))

export const dayUnits = (day) => (day?.drinks ?? []).reduce((sum, drink) => sum + unitsIn(drink), 0)

const sameDrink = (a, b) => a.label === b.label && a.volume === b.volume && a.abv === b.abv

export function withDrink(day, drink, count, id = crypto.randomUUID()) {
  const drinks = day?.drinks ?? []
  const existing = drinks.find((other) => sameDrink(other, drink))
  if (existing) return withCount(day, existing.id, existing.count + count)
  return { drinks: [...drinks, { ...drink, id, count }] }
}

/** A count of 0 takes the drink off. */
export function withCount(day, id, count) {
  const drinks = day.drinks.map((drink) => (drink.id === id ? { ...drink, count } : drink))
  return { drinks: drinks.filter((drink) => drink.count > 0) }
}

/** Adds several drinks at once, such as everything in the calculator. */
export const withDrinks = (day, drinks) =>
  drinks.reduce((current, { label, type, volume, abv, count }) => withDrink(current, { label, type, volume, abv }, count), day)

/** The day in the log, or no entry at all when nothing is logged any more. */
export function withDay(days, iso, day) {
  const next = { ...days }
  if (isLogged(day)) next[iso] = day
  else delete next[iso]
  return next
}

export const sortTargets = (targets) => [...targets].sort((a, b) => a.from.localeCompare(b.from))

/** The latest target that has started by this day. */
export const targetOn = (targets, iso) =>
  sortTargets(targets)
    .filter((target) => target.from <= iso)
    .at(-1) ?? null

/** What to compare this day with: the day itself, or the seven days that count from the target's start. */
export function progressOn({ days, targets }, iso) {
  const target = targetOn(targets, iso)
  if (!target) return null
  const isWeek = target.per === 'week'
  const from = isWeek ? addDays(iso, -(daysBetween(target.from, iso) % 7)) : iso
  const to = isWeek ? addDays(from, 6) : iso
  let units = 0
  for (let day = from; day <= to; day = addDays(day, 1)) units += dayUnits(days[day])
  return { target, from, to, units, isAbove: units > target.units + 1e-9 }
}

/** Nothing logged on a day that is over, since the person's first entry. Earlier days and today do not count. */
export const isMissed = (days, iso, today) =>
  iso < today && !isLogged(days[iso]) && Object.keys(days).some((logged) => logged < iso)

/** The missed days from one day to another, oldest first. */
export const missedIn = (days, from, to, today) =>
  Array.from({ length: daysBetween(from, to) + 1 }, (_, i) => addDays(from, i)).filter((iso) => isMissed(days, iso, today))

/** The last `length` days up to `today`, oldest first. */
export function recentDays({ days, targets }, today, length) {
  return Array.from({ length }, (_, i) => {
    const iso = addDays(today, i - length + 1)
    const target = targetOn(targets, iso)
    return {
      iso,
      logged: isLogged(days[iso]),
      missed: isMissed(days, iso, today),
      units: dayUnits(days[iso]),
      target: target?.per === 'day' ? target.units : null,
    }
  })
}

/** Days from recentDays(), as the chart and the table show them. */
export const dayItems = (recent) => recent.map((day) => ({ ...day, label: shortDate(day.iso), axis: shortDate(day.iso) }))

/** The last weeks that had a weekly target, oldest first. Each counts seven days from the target's start. */
export function recentWeeks({ days, targets }, today, most) {
  const weeks = []
  let iso = today
  while (weeks.length < most) {
    const progress = progressOn({ days, targets }, iso)
    if (!progress) break
    const { target, from, to, units } = progress
    if (target.per === 'week') {
      const week = Array.from({ length: 7 }, (_, i) => addDays(from, i))
      const daysLogged = week.filter((day) => isLogged(days[day])).length
      const daysMissed = missedIn(days, from, to, today).length
      weeks.unshift({ from, to, units, target: target.units, daysLogged, daysMissed })
    }
    // Before this week, or before a daily target, which has no weeks.
    iso = addDays(target.per === 'week' ? from : target.from, -1)
  }
  return weeks
}

// The chart on the narrowest phone, in pixels. On a wider screen the labels only get further apart.
const CHART = { width: 210, height: 160 }
const LABEL_HEIGHT = 16
const LABEL_OFFSETS = [3, -LABEL_HEIGHT - 3, LABEL_HEIGHT + 4, -2 * LABEL_HEIGHT - 4] // above or below the line

/**
 * Where to write the value of each target: where it starts, just above its line, or moved when that would
 * cover another label. One with no free place is left out. Its value is still in the text and the table.
 */
export function targetLabels(items, highest) {
  const labels = []
  items.forEach(({ iso, target }, i) => {
    if (target === null || target === items[i - 1]?.target) return
    const text = formatUnits(target)
    const width = text.length * 8 + 6
    const x = Math.min((i / items.length) * CHART.width, CHART.width - width)
    const line = (target / highest) * CHART.height
    const offset = LABEL_OFFSETS.find((candidate) => {
      const y = line + candidate
      const isFree = labels.every(
        (other) => x >= other.x + other.width || x + width <= other.x || Math.abs(y - other.y) >= LABEL_HEIGHT,
      )
      return y >= 0 && y <= CHART.height + 4 && isFree
    })
    if (offset === undefined) return
    labels.push({ iso, text, width, offset, x, y: line + offset, start: i / items.length, height: target / highest })
  })
  return labels
}

export function summary(recent) {
  const logged = recent.filter((day) => day.logged)
  return {
    logged: logged.length,
    missed: recent.filter((day) => day.missed).length,
    alcoholFree: logged.filter((day) => day.units === 0).length,
    average: logged.length ? logged.reduce((sum, day) => sum + day.units, 0) / logged.length : null,
  }
}
