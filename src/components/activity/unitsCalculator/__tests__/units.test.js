import { describe, expect, it } from 'vitest'
import {
  addDays,
  dayUnits,
  daysBetween,
  formatUnits,
  progressOn,
  readNumber,
  recentDays,
  summary,
  targetOn,
  unitsIn,
  withCount,
  withDay,
  withDrink,
  withDrinks,
} from '../units'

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
    expect(summary(recent)).toEqual({ logged: 2, alcoholFree: 1, average: 2 })
    expect(summary([]).average).toBeNull()
  })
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
})
