// Quiz scores. Saved encrypted, see quizStorage.js.
import { create } from 'zustand'
import { EMPTY_QUIZ, flushQuiz, loadQuiz, updateQuiz } from '@utils/quizStorage'
import { offerSecurity } from '@utils/securityOffer'
import { onBeforeLock } from '@utils/sessionLock'

onBeforeLock(flushQuiz)

const useQuizStore = create((set, get) => {
  const update = async (change) => {
    const { playCount, scores, history, optIn } = get()
    set(change({ playCount, scores, history, optIn })) // at once on screen, then whatever was saved
    try {
      set(await updateQuiz(change))
      return true
    } catch (err) {
      console.error('[quiz] save failed:', err)
      return false
    }
  }

  return {
    ...EMPTY_QUIZ,

    hydrate: async () => {
      try {
        set(await loadQuiz())
      } catch (err) {
        console.error('[quiz] load failed:', err)
      }
    },

    /** Only what is in memory. */
    reset: () => set(EMPTY_QUIZ),

    setOptIn: (optIn) => update((quiz) => ({ ...quiz, optIn })),

    incrementPlayCount: () => update((quiz) => ({ ...quiz, playCount: quiz.playCount + 1 })),

    /** Adds a finished game and keeps the best score of each level. */
    recordGame: async (game) => {
      const dated = { ...game, date: new Date().toISOString() }
      const saved = await update((quiz) => ({
        ...quiz,
        scores: { ...quiz.scores, [game.level]: Math.max(quiz.scores[game.level] || 0, game.score) },
        history: [...quiz.history, dated],
      }))
      if (saved) offerSecurity()
    },
  }
})

export default useQuizStore
