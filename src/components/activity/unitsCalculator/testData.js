// Made-up data, so that the tracker and the taper plan can be seen filled in on a preview.
// UnitsCalculator.jsx loads this file only where hasTestData() allows it, which is never the live app.

import { EMPTY_UNITS } from '@utils/unitsStorage'
import { addDays, withDrink } from './units'

const DRINKS = {
  p: { label: 'Pint', type: 'beer', volume: 568, abv: 5 }, // 2.8 units
  g: { label: 'Medium glass', type: 'wine', volume: 175, abv: 13 }, // 2.3
  s: { label: 'Single', type: 'spirits', volume: 25, abv: 40 }, // 1
  c: { label: 'Test cider', type: 'custom', volume: 500, abv: 6 }, // 3
}

// One entry a day, oldest first, ending today. A letter is a drink, '0' a day without alcohol, '' not logged.
const LOG = [
  ...['ppp', 'ggg', 'pps', '', 'pppg', 'cccs', 'ggs'],
  ...['ppg', 'gg', '0', 'ccc', 'pppp', 'ccpp', 'gs'],
  ...['cc', 'pg', 'ggg', '', '', 'cccp', 'pps'],
  ...['cs', '0', 'gg', 'pp', 'gs', 'ccs', 'cc'],
  ...['ccs', 'pg', 'ppg', '0', 'ccs', 'ccc', ''],
  ...['pps', 'cs', 'ccs', 'gg', '0', 'ccp', 'cc'],
  ...['ccs', 'cc', 'pg', '', 'cc', '0', 'cs'],
]

// Days before today that each made-up target starts. The last one starts in the future.
const TARGETS = [
  { daysAgo: 48, units: 48, per: 'week' },
  { daysAgo: 34, units: 35, per: 'week' },
  { daysAgo: 20, units: 7, per: 'day' },
  { daysAgo: 6, units: 6, per: 'day' },
  { daysAgo: -8, units: 5, per: 'day' },
]

export function testData(today) {
  const days = {}
  LOG.forEach((entry, i) => {
    if (entry === '') return
    days[addDays(today, i - LOG.length + 1)] =
      entry === '0'
        ? { drinks: [], none: true }
        : [...entry].reduce((day, letter) => withDrink(day, DRINKS[letter], 1), undefined)
  })
  return {
    ...EMPTY_UNITS,
    isTestData: true,
    days,
    custom: [{ ...DRINKS.c, id: 'test-cider' }],
    targets: TARGETS.map(({ daysAgo, units, per }, i) => ({
      id: `test-target-${i}`,
      from: addDays(today, -daysAgo),
      units,
      per,
    })),
  }
}
