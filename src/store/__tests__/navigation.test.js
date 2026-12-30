import { beforeEach, expect, it } from 'vitest'
import { MORE_ID, TOOLS_ID } from '@data/screens'
import useAppStore from '@store/useAppStore'

const HOME = -1
const SETTINGS = 12
const { setActivity, goHome } = useAppStore.getState()
const screen = () => useAppStore.getState().activity

beforeEach(() => goHome())

it('an activity opened from More closes back to More', () => {
  setActivity(MORE_ID)
  setActivity(SETTINGS)
  setActivity(HOME)
  expect(screen()).toBe(MORE_ID)
})

it('an activity opened from the tools closes to home', () => {
  setActivity(MORE_ID)
  setActivity(TOOLS_ID)
  setActivity(SETTINGS)
  setActivity(HOME)
  expect(screen()).toBe(HOME)
})

it('leaving More itself goes home', () => {
  setActivity(MORE_ID)
  setActivity(HOME)
  expect(screen()).toBe(HOME)
})
