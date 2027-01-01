import { describe, expect, it } from 'vitest'
import { BLANK_PLAN, formFor, pausePlan, planTargets, readPlan, resumePlan, withPlan } from '../taper'
import { recentWeeks } from '../units'

const FORM = { per: 'day', amount: '10', reduceBy: '2', every: '3', unit: 'day', goal: '5', from: '2027-01-01' }
const planOf = (changes) => readPlan({ ...FORM, ...changes }).plan
const errorOf = (changes, earliest) => readPlan({ ...FORM, ...changes }, earliest).error
const short = (targets) => targets.map(({ from, units }) => `${from.slice(5)} ${units}`)

it('starts with every field empty', () => {
  expect(new Set(Object.values(BLANK_PLAN))).toEqual(new Set(['']))
})

describe('working out targets', () => {
  it('takes the reduction off each cycle, and stops at the goal', () => {
    expect(planTargets(planOf())).toEqual([
      { from: '2027-01-01', units: 10, per: 'day' },
      { from: '2027-01-04', units: 8, per: 'day' },
      { from: '2027-01-07', units: 6, per: 'day' },
      { from: '2027-01-10', units: 5, per: 'day' },
    ])
  })

  it('can go down to zero, and adds tenths up exactly', () => {
    const targets = planTargets(planOf({ amount: '0,7', reduceBy: '0.1', goal: '0' }))
    expect(targets.map(({ units }) => units)).toEqual([0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1, 0])
  })

  it('changes weekly totals only after whole weeks', () => {
    const plan = planOf({ per: 'week', every: '2', unit: 'day' })
    expect(plan.unit).toBe('week')
    expect(short(planTargets(plan))).toEqual(['01-01 10', '01-15 8', '01-29 6', '02-12 5'])
  })
})

it('says what is wrong with a plan', () => {
  for (const field of Object.keys(FORM)) expect(errorOf({ [field]: '' }), field).toBe('missing')
  expect(errorOf({ amount: '1001' })).toBe('tooHigh')
  expect(errorOf({ reduceBy: '0.25' })).toBe('decimals')
  for (const every of ['0', '1.5', '366']) expect(errorOf({ every })).toBe('every')
  expect(errorOf({ reduceBy: '0' })).toBe('reduceBy')
  expect(errorOf({ goal: '10' })).toBe('goal')
  expect(errorOf({ amount: '1000', reduceBy: '0.1', goal: '0' })).toBe('tooLong')
  expect(errorOf({}, '2027-01-02')).toBe('past')
  expect(errorOf({}, '2027-01-01')).toBeUndefined()
})

describe('a plan that has started', () => {
  const units = withPlan([], planOf(), '2027-01-01')

  it('keeps its target while paused, and then waits a full cycle', () => {
    const paused = pausePlan(units, '2027-01-06')
    expect(short(paused.targets)).toEqual(['01-01 10', '01-04 8'])
    const resumed = resumePlan(paused, '2027-02-01')
    expect(resumed.plan.paused).toBe(false)
    expect(short(resumed.targets)).toEqual(['01-01 10', '01-04 8', '02-04 6', '02-07 5'])
  })

  it('by the week, resumes between two weeks, and never sooner than a full cycle', () => {
    const weekly = withPlan([], planOf({ per: 'week', every: '1' }), '2027-01-01')
    const resumed = resumePlan(pausePlan(weekly, '2027-01-02'), '2027-01-05')
    expect(short(resumed.targets)).toEqual(['01-01 10', '01-15 8', '01-22 6', '01-29 5'])
    expect(recentWeeks({ days: {}, ...resumed }, '2027-01-16', 12).map(({ target }) => target)).toEqual([10, 10, 8])
  })

  it('goes on from the target of today when it is changed, and keeps the past', () => {
    expect(formFor(units.plan, units.targets, '2027-01-05')).toEqual({ ...FORM, amount: '8', from: '' })
    const changed = withPlan(units.targets, planOf({ amount: '9', goal: '8', reduceBy: '1', from: '2027-01-09' }), '2027-01-05')
    expect(short(changed.targets)).toEqual(['01-01 10', '01-04 8', '01-09 9', '01-12 8'])
  })

  it('shows what was entered when it has not started', () => {
    expect(formFor(units.plan, units.targets, '2026-12-31')).toEqual(FORM)
  })
})
