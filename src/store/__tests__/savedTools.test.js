import { expect, it, vi } from 'vitest'
import data from '@data/tools'
import usePrivateStore from '@store/usePrivateStore'
import { loadApp } from '@utils/settingsStorage'

vi.mock('@utils/settingsStorage', () => ({ loadApp: vi.fn(), saveApp: vi.fn() }))

const REMOVED = 'cG9zdDoxMTY=' // R.A.I.N.
const KEPT = data.tools.nodes[0].id

it('drops saved tools that are no longer in the app', async () => {
  loadApp.mockResolvedValue({ userToolIDs: [REMOVED, KEPT], sosToolIDs: [KEPT, REMOVED], myToolsHome: true })
  await usePrivateStore.getState().hydrate()
  expect(usePrivateStore.getState()).toMatchObject({ userToolIDs: [KEPT], sosToolIDs: [KEPT], filterTools: true })
})

it('opens on all the tools when none of the saved ones are left', async () => {
  loadApp.mockResolvedValue({ userToolIDs: [REMOVED], myToolsHome: true })
  await usePrivateStore.getState().hydrate()
  expect(usePrivateStore.getState()).toMatchObject({ userToolIDs: [], filterTools: false })
})
