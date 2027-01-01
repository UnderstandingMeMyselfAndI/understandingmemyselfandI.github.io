// The sums behind the taper planner. Every target comes from what the person entered: where to start,
// how much to take off, how often, and where to stop. It must never suggest any of these.
//
// A plan is { per: 'day' | 'week', amount, reduceBy, every, unit: 'day' | 'week', goal, from, paused }.

import { addDays, daysBetween, readNumber, targetOn } from './units'

const MAX_UNITS = 1000
const MAX_EVERY = 365
const MAX_TARGETS = 366

/** Empty on purpose. Anything filled in here would be a suggestion. */
export const BLANK_PLAN = { per: '', amount: '', reduceBy: '', every: '', unit: '', goal: '', from: '' }

const cycleDays = ({ every, unit }) => every * (unit === 'week' ? 7 : 1)

/** From one amount down to the goal. The last step is shorter if a whole one would go past the goal. */
function amountsFrom(start, { reduceBy, goal }) {
  // In tenths, because 0.1 cannot be added up exactly.
  const tenths = (units) => Math.round(units * 10)
  const amounts = [tenths(start)]
  while (amounts.at(-1) > tenths(goal)) amounts.push(Math.max(amounts.at(-1) - tenths(reduceBy), tenths(goal)))
  return amounts.map((amount) => amount / 10)
}

const toTargets = (amounts, plan, from) =>
  amounts.map((units, i) => ({ from: addDays(from, i * cycleDays(plan)), units, per: plan.per }))

/** Every target of a plan, with the day it starts. */
export const planTargets = (plan) => toTargets(amountsFrom(plan.amount, plan), plan, plan.from)

/** Reads the form. Returns { plan }, or { error } with the name of the message to show. */
export function readPlan(form, earliest) {
  const { per, from } = form
  const unit = per === 'week' ? 'week' : form.unit // a weekly total can only change between weeks
  const [amount, reduceBy, every, goal] = [form.amount, form.reduceBy, form.every, form.goal].map(readNumber)
  if ([amount, reduceBy, every, goal].includes(null) || !per || !unit || !from) return { error: 'missing' }
  if ([amount, reduceBy, goal].some((units) => units > MAX_UNITS)) return { error: 'tooHigh' }
  if ([amount, reduceBy, goal].some((units) => Number(units.toFixed(1)) !== units)) return { error: 'decimals' }
  if (!Number.isInteger(every) || every < 1 || every > MAX_EVERY) return { error: 'every' }
  if (reduceBy === 0) return { error: 'reduceBy' }
  if (goal >= amount) return { error: 'goal' }
  if (earliest && from < earliest) return { error: 'past' }
  if ((amount - goal) / reduceBy > MAX_TARGETS - 1) return { error: 'tooLong' }
  return { plan: { per, amount, reduceBy, every, unit, goal, from, paused: false } }
}

const started = (targets, today) => targets.filter((target) => target.from <= today)
export const nextTarget = (targets, today) => targets.find((target) => target.from > today) ?? null

/** The form for changing a plan. Once it has started, it goes on from the target they have now. */
export function formFor(plan, targets, today) {
  const form = Object.fromEntries(Object.keys(BLANK_PLAN).map((field) => [field, String(plan[field])]))
  // No date is filled in, because what is over cannot change.
  return plan.from <= today ? { ...form, amount: String(targetOn(targets, today).units), from: '' } : form
}

/** Stores a new or changed plan. Targets that have already started stay, so the history stays true. */
export const withPlan = (targets, plan, today) => ({
  plan,
  targets: [...started(targets, today).filter((target) => target.from < plan.from), ...planTargets(plan)],
})

/** Keeps the target of today until the plan is resumed. */
export const pausePlan = ({ plan, targets }, today) => ({
  plan: { ...plan, paused: true },
  targets: started(targets, today),
})

/** The targets that are left. The next one starts a full cycle after today, so a pause never adds up to a faster cut. */
export function resumedTargets({ plan, targets }, today) {
  const current = targetOn(targets, today)
  let from = addDays(today, cycleDays(plan))
  // A weekly target counts weeks from its own start, so it can only change between two of them.
  if (plan.per === 'week') from = addDays(from, (7 - (daysBetween(current.from, from) % 7)) % 7)
  return toTargets(amountsFrom(current.units, plan).slice(1), plan, from)
}

export const resumePlan = (units, today) => ({
  plan: { ...units.plan, paused: false },
  targets: [...units.targets, ...resumedTargets(units, today)],
})
