// Catches slips in the app's content: a repeated id, a dead link or a missing explanation.
import { describe, expect, it } from 'vitest'
import { ACTIVITY_LOADERS } from '@activity/activityLoaders'
import { activities, strings } from '@data/config'
import settings from '@data/dataSettings'
import lingo from '@data/lingo'
import { PROMO_PATHS } from '@data/promoPaths'
import quiz from '@data/quiz'
import { HOME_IDS, TAB_BAR_IDS } from '@data/screens'
import toolsData from '@data/tools'
import videosData from '@data/videosNew'
import { extractYouTubeId, sanitizeStringForUrl } from '@js/utils'
import useAppStore from '@store/useAppStore'
import usePrivateStore from '@store/usePrivateStore'

const tools = toolsData.tools.nodes
const videos = new Map(videosData.data.videos.nodes.map((video) => [video.databaseId, video]))
const repeated = (list) => list.filter((item, index) => list.indexOf(item) !== index)

describe('tools', () => {
  it('have unique ids and web addresses', () => {
    expect(repeated(tools.map((tool) => tool.id))).toEqual([])
    expect(repeated(tools.map((tool) => sanitizeStringForUrl(tool.title)))).toEqual([])
  })

  it.each(tools.map((tool) => [tool.title, tool.toolFieldGroup]))('%s is complete', (title, content) => {
    expect(content.description).toBeTruthy()
    for (const { id } of content.videosField?.nodes ?? []) {
      expect(videos.has(id), `video ${id} exists`).toBe(true)
    }
    if (!content.isAcronym) return
    for (const letter of content.letters) {
      expect(letter.meaning).toBeTruthy()
      expect(letter.definition, letter.meaning).toBeTruthy()
    }
    // H.A.L.T. needs four explanations. "The Six Ps" has its number in words, not letters.
    if (title.includes('.')) expect(content.letters).toHaveLength(title.replace(/[^a-z]/gi, '').length)
  })

  it('link only to videos that can be played', () => {
    const broken = [...videos.values()].filter((video) => !extractYouTubeId(video.videosFieldGroup.url))
    expect(broken.map((video) => video.title)).toEqual([])
  })
})

describe('activities', () => {
  it('have unique ids and web addresses', () => {
    expect(repeated(activities.map((activity) => activity.id))).toEqual([])
    expect(repeated(activities.map((activity) => activity.url))).toEqual([])
  })

  it('that open full screen have something to show', () => {
    const empty = activities.filter((activity) => activity.modal && !ACTIVITY_LOADERS[activity.url])
    // The CCPA page is not built yet, and nothing links to it.
    expect(empty.map((activity) => activity.url)).toEqual(['ccpaprivacy'])
  })

  it('are all known to the loaders and the tab bar', () => {
    const urls = activities.map((activity) => activity.url)
    const ids = activities.map((activity) => activity.id)
    expect(Object.keys(ACTIVITY_LOADERS).filter((url) => !urls.includes(url))).toEqual([])
    expect([...HOME_IDS, ...TAB_BAR_IDS].filter((id) => !ids.includes(id))).toEqual([])
  })
})

it('every setting switches something', () => {
  for (const setting of settings.flatMap((group) => group.settings)) {
    const state = (setting.store === 'private' ? usePrivateStore : useAppStore).getState()
    expect(typeof setting.stateSelector(state), setting.name).toBe('boolean')
    expect(typeof setting.setStateAction(state), setting.name).toBe('function')
  }
})

it('every lingo entry is unique and explained', () => {
  expect(repeated(lingo.map((entry) => entry.title))).toEqual([])
  expect(repeated(lingo.map((entry) => entry.id))).toEqual([])
  expect(lingo.filter((entry) => !entry.lingoFieldGroup?.description)).toEqual([])
})

it.each(Object.entries(quiz.levels))('every %s quiz question has one right answer', (_level, questions) => {
  expect(repeated(questions.map((item) => item.question))).toEqual([])
  for (const { question, answers, correctMessage, incorrectMessage } of questions) {
    expect(answers.filter((answer) => answer.isCorrect), question).toHaveLength(1)
    expect(repeated(answers.map((answer) => answer.text)), question).toEqual([])
    expect(correctMessage && incorrectMessage, question).toBeTruthy()
  }
})

it('no text uses emojis', () => {
  // The text of each value, whether plain or JSX. React's own fields are left out, because they loop.
  const texts = (value) => {
    if (typeof value === 'string') return [value]
    if (!value || typeof value !== 'object') return []
    if (value.$$typeof) return texts(value.props?.children)
    return Object.values(value).flatMap(texts)
  }
  const all = texts([strings, activities, settings, lingo, quiz, toolsData, videosData])
  expect(all.length).toBeGreaterThan(500)
  // Includes symbols drawn as emojis, but not \u00a9, \u00ae, \u2122, digits or plain arrows.
  expect(all.filter((text) => /\p{Emoji_Presentation}|\p{Emoji_Modifier}|\uFE0F|[\u2600-\u27BF]/u.test(text))).toEqual([])
})

it('short links for leaflets do not hide a screen', () => {
  expect(PROMO_PATHS.filter((path) => activities.some((activity) => activity.url === path))).toEqual([])
})
