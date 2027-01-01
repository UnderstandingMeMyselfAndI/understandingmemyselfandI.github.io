import { describe, expect, it } from 'vitest'
import {
  addDays,
  dayUnits,
  daysBetween,
  formatUnits,
  progressOn,
  readNumber,
  recentDays,
  recentWeeks,
  summary,
  targetLabels,
  targetOn,
  unitsIn,
  withCount,
  withDay,
  withDrink,
  withDrinks,
} from '../units'
import { hasTestData } from '../hasTestData'
import { testData } from '../testData'

const PINT = { label: 'Pint', type: 'beer', volume: 568, abv: 5 }
const SINGLE = { label: 'Single', type: 'spirits', volume: 25, abv: 40 }
const singles = (count) => withDrink(undefined, SINGLE, count)

it('works out UK units', () => {
  expect(unitsIn(PINT)).toBeCloseTo(2.84)
  expect(formatUnits(unitsIn({ ...PINT, count: 2 }))).toBe('5.7')
  expect(formatUnits(3)).toBe('3')
})

it('reads typed numbers, also with a comma, and nothing else', () => {
  const typed = ['4.5', '4,5', ' 12 ', '0', '', 'abc', '-3', '1e5', '1.2.3']
  expect(typed.map(readNumber)).toEqual([4.5, 4.5, 12, 0, null, null, null, null, null])
})

it('counts days across clock changes and years', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  expect(addDays('2026-10-25', 1)).toBe('2026-10-26')
  expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2)
})

describe('the log', () => {
  it('adds the same drink to its count, and forgets a day that is empty again', () => {
    let day = withDrink(singles(1), SINGLE, 2)
    expect(day.drinks).toHaveLength(1)
    expect(dayUnits(day)).toBe(3)
    day = withDrinks(day, singles(2).drinks)
    expect(dayUnits(day)).toBe(5)
    day = withCount(day, day.drinks[0].id, 0)
    expect(withDay({ '2027-01-01': singles(1) }, '2027-01-01', day)).toEqual({})
  })

  it('a drink replaces "no alcohol"', () => {
    expect(withDrink({ drinks: [], none: true }, PINT, 1).none).toBeUndefined()
  })

  it('keeps days that were not logged out of the average', () => {
    const days = { '2027-01-01': singles(4), '2026-12-31': { drinks: [], none: true } }
    const recent = recentDays({ days, targets: [] }, '2027-01-01', 7)
    expect(recent[0].iso).toBe('2026-12-26')
    expect(summary(recent)).toEqual({ logged: 2, missed: 0, alcoholFree: 1, average: 2 })
    expect(summary([]).average).toBeNull()
  })
})

it('counts missed days after the first entry, without today, and keeps them out of the average', () => {
  const days = { '2026-12-29': singles(4), '2026-12-31': singles(2) }
  const recent = recentDays({ days, targets: [] }, '2027-01-01', 7)
  expect(recent.filter((day) => day.missed).map((day) => day.iso)).toEqual(['2026-12-30'])
  expect(summary(recent)).toEqual({ logged: 2, missed: 1, alcoholFree: 0, average: 3 })
  expect(summary(recentDays({ days: {}, targets: [] }, '2027-01-01', 7)).missed).toBe(0)
})

describe('targets', () => {
  const targets = [
    { id: 'b', from: '2027-01-05', units: 3, per: 'week' },
    { id: 'a', from: '2027-01-01', units: 4, per: 'day' },
  ]

  it('the latest one that has started counts', () => {
    expect(targetOn(targets, '2026-12-31')).toBeNull()
    expect(targetOn(targets, '2027-01-04').id).toBe('a')
    expect(targetOn(targets, '2027-01-05').id).toBe('b')
  })

  it('a daily target looks at one day, and reaching it is not above it', () => {
    const days = { '2027-01-02': singles(4), '2027-01-03': singles(5) }
    expect(progressOn({ days, targets }, '2027-01-02')).toMatchObject({ units: 4, isAbove: false })
    expect(progressOn({ days, targets }, '2027-01-03')).toMatchObject({ units: 5, isAbove: true })
  })

  it('a weekly target adds up seven days from its start', () => {
    const days = {
      '2027-01-04': singles(9),
      '2027-01-05': singles(1),
      '2027-01-11': singles(1),
      '2027-01-12': singles(7),
    }
    const first = { from: '2027-01-05', to: '2027-01-11', units: 2, isAbove: false }
    expect(progressOn({ days, targets }, '2027-01-08')).toMatchObject(first)
    expect(progressOn({ days, targets }, '2027-01-12')).toMatchObject({ from: '2027-01-12', units: 7, isAbove: true })
  })

  it('weeks to compare say how many of their days were logged, and skip daily targets', () => {
    const plan = [...targets, { id: 'c', from: '2026-12-20', units: 9, per: 'week' }]
    const days = { '2026-12-21': singles(2), '2027-01-05': { drinks: [], none: true }, '2027-01-12': singles(1) }
    expect(recentWeeks({ days, targets: plan }, '2027-01-13', 12)).toEqual([
      { from: '2026-12-20', to: '2026-12-26', units: 2, target: 9, daysLogged: 1, daysMissed: 5 },
      { from: '2026-12-27', to: '2027-01-02', units: 0, target: 9, daysLogged: 0, daysMissed: 7 },
      { from: '2027-01-05', to: '2027-01-11', units: 0, target: 3, daysLogged: 1, daysMissed: 6 },
      { from: '2027-01-12', to: '2027-01-18', units: 1, target: 3, daysLogged: 1, daysMissed: 0 },
    ])
    expect(recentWeeks({ days, targets: plan }, '2027-01-13', 2)).toHaveLength(2)
    expect(recentWeeks({ days, targets: [] }, '2027-01-13', 12)).toEqual([])
  })
})

describe('target values on a chart', () => {
  const chart = (targets) => targets.map((target, i) => ({ iso: String(i), target }))

  it('are written where each target starts', () => {
    const labels = targetLabels(chart([null, 7, 7, 7, 6, 6, 6]), 10)
    expect(labels.map(({ iso, text }) => [iso, text])).toEqual([
      ['1', '7'],
      ['4', '6'],
    ])
  })

  it('never cover each other, also when a target changes every day', () => {
    for (const length of [7, 12, 30]) {
      const labels = targetLabels(chart(Array.from({ length }, (_, i) => 41.5 - i)), 45)
      expect(labels.length).toBeGreaterThan(5)
      for (const a of labels) {
        for (const b of labels) {
          if (a === b) continue
          const isApart = a.x + a.width <= b.x || b.x + b.width <= a.x || Math.abs(a.y - b.y) >= 16
          expect(isApart, `${a.text} and ${b.text}`).toBe(true)
        }
      }
    }
  })
})

describe('test data', () => {
  it('is offered on previews and never on the live app', () => {
    const live = ['app.ummi.now', 'www.ummi.now', 'ummi.now', 'ummi-app.brendan-oliver.workers.dev', 'localhost.ummi.now']
    expect(live.filter(hasTestData)).toEqual([])
    const previews = ['5935a42d-ummi-app.brendan-oliver.workers.dev', 'localhost']
    expect(previews.filter(hasTestData)).toEqual(previews)
  })

  it('covers every case the charts can show', () => {
    const units = testData('2027-01-01')
    const recent = recentDays(units, '2027-01-01', 21)
    const logged = recent.filter((day) => day.logged)
    expect(recent.some((day) => !day.logged)).toBe(true)
    expect(logged.some((day) => day.units === 0)).toBe(true)
    expect(logged.some((day) => day.units > day.target)).toBe(true)
    expect(logged.some((day) => day.units > 0 && day.units < day.target)).toBe(true)
    expect(logged.some((day) => day.units === day.target)).toBe(true)
    const weeks = recentWeeks(units, '2027-01-01', 12)
    expect(weeks).toHaveLength(4)
    expect(new Set(weeks.map((week) => week.units > week.target)).size).toBe(2)
    expect(units.warningAgreedAt).toBeNull()
  })
})
