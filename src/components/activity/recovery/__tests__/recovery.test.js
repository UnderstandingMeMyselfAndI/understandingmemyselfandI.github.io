import { expect, it } from 'vitest'
import { localDateTime, patternsIn, withItem } from '../recovery'

const urge = (time, triggers, strength, after = null) => ({ at: `2026-12-01T${time}`, triggers, strength, after })

it('counts what sets urges off, when they come and how many eased', () => {
  const found = patternsIn([
    urge('04:59', ['lonely'], 8, 3),
    urge('05:00', ['lonely', 'tired'], 6, 6),
    urge('17:00', ['stress', 'lonely'], 5),
    urge('21:59', [], 5, 7),
    urge('22:00', ['tired'], 4, 1),
  ])
  expect(found.triggers).toEqual([
    { id: 'lonely', count: 3 },
    { id: 'tired', count: 2 },
    { id: 'stress', count: 1 },
  ])
  expect(Object.fromEntries(found.times.map(({ id, count }) => [id, count]))).toEqual({ night: 2, evening: 2, morning: 1 })
  expect([found.eased, found.rated]).toEqual([2, 4])
})

it('writes local time, and replaces an item in place', () => {
  expect(localDateTime(new Date(2026, 0, 5, 9, 7))).toBe('2026-01-05T09:07')
  const list = [{ id: 1 }, { id: 2 }]
  expect(withItem(list, { id: 1, a: 1 })).toEqual([{ id: 1, a: 1 }, { id: 2 }])
  expect(withItem(list, { id: 3 })).toHaveLength(3)
})
