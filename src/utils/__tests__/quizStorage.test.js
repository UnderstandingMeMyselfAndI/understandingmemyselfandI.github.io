import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { PIN, QUIZ, openApp, openAppFrom, rawStores, readLocalStorage, recordDisk, refuseWrites } from './helpers'

const OLD_KEY = 'ummi-quiz'
const putOldText = (state = QUIZ) => localStorage.setItem(OLD_KEY, JSON.stringify({ state, version: 0 }))

async function expectNoPlaintext(app) {
  const device = JSON.stringify([readLocalStorage(), await rawStores(app)])
  for (const secret of [OLD_KEY, 'accuracy', 'playCount', '2026-11-24']) expect(device).not.toContain(secret)
}

beforeEach(() => void vi.spyOn(console, 'error').mockImplementation(() => {}))
afterEach(() => vi.restoreAllMocks())

it('keeps scores after a reload, encrypted', async () => {
  const app = await openApp()
  await app.quiz.updateQuiz(() => QUIZ)
  const reloaded = await openApp()
  expect(await reloaded.quiz.loadQuiz()).toEqual(QUIZ)
  await expectNoPlaintext(reloaded)
})

it('keeps every one of several quick changes', async () => {
  const app = await openApp()
  const play = (quiz) => ({ ...quiz, playCount: quiz.playCount + 1 })
  await Promise.all([1, 2, 3].map(() => app.quiz.updateQuiz(play)))
  expect((await app.quiz.loadQuiz()).playCount).toBe(3)
})

it('moves old scores and loses nothing if the tab closes after any single write', async () => {
  putOldText()
  const app = await openApp()
  const states = await recordDisk(app, () => app.quiz.migrateQuiz())
  expect(states.length).toBeGreaterThan(2)
  for (const [step, state] of states.entries()) {
    const reopened = await openAppFrom(state)
    expect(await reopened.quiz.loadQuiz(), `after write ${step}`).toEqual(QUIZ)
    await expectNoPlaintext(reopened)
  }
})

it('adds old scores to ones that are already encrypted', async () => {
  const app = await openApp()
  const newer = { level: 'easy', score: 9, total: 15, accuracy: 60, date: '2026-12-25T08:30:00.000Z' }
  await app.quiz.updateQuiz(() => ({ playCount: 1, scores: { easy: 9, hard: 4 }, history: [newer], optIn: false }))
  putOldText()
  expect(await app.quiz.loadQuiz()).toEqual({
    playCount: 2,
    scores: { easy: 11, hard: 4 },
    history: [...QUIZ.history, newer],
    optIn: false,
  })
})

it('still shows old scores when storage is full, and moves them next time', async () => {
  putOldText()
  const app = await openApp()
  refuseWrites()
  expect(await app.quiz.loadQuiz()).toEqual(QUIZ)
  expect(localStorage.getItem(OLD_KEY)).not.toBeNull()
  vi.restoreAllMocks()
  const next = await openApp()
  expect(await next.quiz.loadQuiz()).toEqual(QUIZ)
  await expectNoPlaintext(next)
})

it('waits for the unlock when a passcode is set', async () => {
  const before = await openApp()
  await before.gate.createPasscode(PIN)
  putOldText()
  const app = await openApp()
  await expect(app.quiz.migrateQuiz()).rejects.toMatchObject({ code: 'LOCKED' })
  expect(localStorage.getItem(OLD_KEY)).not.toBeNull()
  await app.gate.unlock(PIN)
  expect(await app.quiz.loadQuiz()).toEqual(QUIZ)
  await expectNoPlaintext(app)
})

it('keeps an encrypted copy of old text that it cannot read', async () => {
  localStorage.setItem(OLD_KEY, '{"state":{"history":[{"accuracy"')
  const app = await openApp()
  expect(await app.quiz.loadQuiz()).toEqual(app.quiz.EMPTY_QUIZ)
  expect(await app.settings.loadPrivate('quiz.damaged')).toEqual(['{"state":{"history":[{"accuracy"'])
  await expectNoPlaintext(app)
})
