import { describe, expect, it } from 'vitest'
import { extractYouTubeId, sanitizeStringForUrl } from '@js/utils'
import { formatSmallWinDate, fromIsoDate, toIsoDate } from '@utils/formatSmallWinDate'
import { rankSuggestions } from '@utils/rankSuggestions'

describe('dates of wins', () => {
  const now = new Date(2026, 2, 30, 0, 30) // Just after midnight, the day after UK clocks go forward.

  it.each([
    ['2026-03-30', 'Today'],
    ['2026-03-29', 'Yesterday'],
    ['2026-03-28', 'Sat'],
    ['2026-03-24', 'Tue'],
    ['2026-03-23', '23 March'],
    ['2025-12-31', '31 December 2025'],
    ['', ''],
    ['not a date', ''],
  ])('%s is shown as "%s"', (date, shown) => {
    expect(formatSmallWinDate(date, now)).toBe(shown)
  })

  it('keep their day when saved and read back', () => {
    expect(toIsoDate(fromIsoDate('2026-03-29'))).toBe('2026-03-29')
  })
})

describe('name suggestions', () => {
  const people = ['Joanna', 'Sam', 'Ana', 'Anders']

  it('put names that start with the text first', () => {
    expect(rankSuggestions(people, 'an', [])).toEqual(['Ana', 'Anders', 'Joanna'])
  })

  it('leave out people already added, whatever the capitals', () => {
    expect(rankSuggestions(people, 'an', ['ANA'])).toEqual(['Anders', 'Joanna'])
  })
})

describe('web addresses', () => {
  it.each([
    ['H.A.L.T.', 'h-a-l-t-'],
    ['Play The Tape Forward', 'play-the-tape-forward'],
    ['The F*ck It Button', 'the-f-ck-it-button'],
  ])('%s becomes %s', (title, slug) => {
    expect(sanitizeStringForUrl(title)).toBe(slug)
  })

  it.each(['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://youtu.be/dQw4w9WgXcQ'])(
    'finds the video in %s',
    (url) => expect(extractYouTubeId(url)).toBe('dQw4w9WgXcQ'),
  )
})
