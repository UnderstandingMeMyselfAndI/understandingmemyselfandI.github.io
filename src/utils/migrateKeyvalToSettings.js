// One-shot migration from legacy keyval-store/keyval to ummi-db/settings.
// v1: baseline migration.
// v2: move yourToolsEnabled from plaintext config to encrypted app.
// v3: move feature flags into encrypted app.
// v4: remove PINLockEnabled (dead field).
// v5: remove smoothScrollEnabled (dead field).

import { get, set, del } from 'idb-keyval'
import { hasPasscode, isUnlocked, subscribeLockState } from './securityGate'
import { LEGACY_KEY, LEGACY_RENAMED_KEY } from './plaintextData'
import {
  loadApp,
  loadConfig,
  loadMeta,
  loadPrivate,
  saveApp,
  saveConfig,
  saveMeta,
  savePrivateVerified,
  deletePrivate,
  clearAllSettings,
} from './settingsStorage'

// The old wheels that were imported, kept (encrypted) only until the plaintext
// copy is gone. Without it, a copy that could not be deleted would bring back
// wheels that the user has deleted since.
const IMPORTED_WHEELS_KEY = 'wheelHistory.imported'
const MIGRATION_VERSION = 5

const ENCRYPTED_KEYS = [
  'userToolIDs',
  'yourToolsEnabled',
  'toolboxFilterEnabled',
  'toolsEnabled',
  'wheelHistory',
  'rememberWheels',
  'wheelOfLifeEnabled',
  'daysCounterEnabled',
  'quizEnabled',
  'unitsCalculatorEnabled',
  // smoothScrollEnabled removed — field deleted
]

const PLAINTEXT_KEYS = [
  'theme',
  'textScale',
  'quickExitEnabled',
  'quickExitMessageEnabled',
  'allowCookies',
  'allowThirdPartyCookies',
  'showQuickExitOnboarding',
  'quickExitURL',
  'exitButtonPosition',
  'showBurgerStack',
  'version',
  'lastVersionCheck',
  'nss',
  'isInstallable',
  'isInstalled',
  'vc',
  'lvd',
  'fvd',
  'spv',
  'gae',
  'currency',
  'ageVerified',
]

const LEGACY_MAP = {
  ins: 'isInstallable',
  isisn: 'isInstalled',
  dc: 'daysCounterEnabled',
  wol: 'wheelOfLifeEnabled',
  quiz: 'quizEnabled',
  uc: 'unitsCalculatorEnabled',
  // Ss removed — smoothScrollEnabled deleted
  tls: 'toolsEnabled',
  tf: 'toolboxFilterEnabled',
  yt: 'yourToolsEnabled',
  qe: 'quickExitEnabled',
  qem: 'quickExitMessageEnabled',
  c: 'allowCookies',
  tpc: 'allowThirdPartyCookies',
  sqeo: 'showQuickExitOnboarding',
  qeu: 'quickExitURL',
  lvc: 'lastVersionCheck',
}

const DEPRECATED_FIELDS = ['PINLockEnabled', 'smoothScrollEnabled']

function pick(state, keys) {
  const out = {}
  for (const k of keys) {
    const canonical = LEGACY_MAP[k] ?? k
    if (state[canonical] !== undefined) out[k] = state[canonical]
    else if (state[k] !== undefined) out[k] = state[k]
  }
  return out
}

function parseLegacy(raw) {
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
    return parsed?.state ?? null
  } catch {
    return null
  }
}

async function readLegacy() {
  return parseLegacy((await get(LEGACY_KEY)) ?? (await get(LEGACY_RENAMED_KEY)))
}

async function renameLegacy() {
  const raw = await get(LEGACY_KEY)
  if (!raw) return
  await set(LEGACY_RENAMED_KEY, raw)
  await del(LEGACY_KEY)
}

// Deletes a plaintext copy once everything in it is known to be encrypted.
// Throws, and keeps the copy, if that cannot be confirmed.
async function removeLegacyCopy(name) {
  const raw = await get(name)
  if (raw === undefined) return true
  const state = parseLegacy(raw)
  const wheels = state?.wheelHistory ?? []
  if (!state || typeof state !== 'object' || !Array.isArray(wheels)) throw new Error(`"${name}" cannot be read.`)

  const app = await loadApp()
  if (!app) throw new Error('There are no encrypted settings to compare with.')

  // A wheel that is not in the encrypted history was deleted by the user or never
  // imported. We cannot tell, so it is imported, once. Newer settings win.
  const current = app.wheelHistory ?? []
  const imported = (await loadPrivate(IMPORTED_WHEELS_KEY)) ?? []
  const known = new Set([...current, ...imported].map((wheel) => JSON.stringify(wheel)))
  const missing = wheels.filter((wheel) => !known.has(JSON.stringify(wheel)))
  const old = pick(state, ENCRYPTED_KEYS)
  if (missing.length > 0 || Object.keys(old).some((key) => !(key in app))) {
    const byDate = (a, b) => String(a?.date ?? '').localeCompare(String(b?.date ?? ''))
    await savePrivateVerified('app', { ...old, ...app, wheelHistory: [...missing, ...current].sort(byDate) })
  }
  if (wheels.length > 0) await savePrivateVerified(IMPORTED_WHEELS_KEY, [...imported, ...missing, ...current])

  // Another tab may have changed it meanwhile. Then it is checked next time.
  if (JSON.stringify(await get(name)) !== JSON.stringify(raw)) return false
  await del(name)
  return true
}

async function removeLegacyCopies() {
  if (hasPasscode() && !isUnlocked()) return
  let allGone = true
  for (const name of [LEGACY_KEY, LEGACY_RENAMED_KEY]) {
    try {
      if (!(await removeLegacyCopy(name))) allGone = false
    } catch (err) {
      allGone = false
      console.error('[settings-migration] old copy kept, will retry:', err)
    }
  }
  if (allGone && (await loadPrivate(IMPORTED_WHEELS_KEY))) await deletePrivate(IMPORTED_WHEELS_KEY)
}

async function moveEncryptedFieldsFromConfig() {
  const config = await loadConfig()
  if (!config) return false

  const stillInConfig = ENCRYPTED_KEYS.filter((k) => k in config)
  if (stillInConfig.length === 0) return false

  if (hasPasscode() && !isUnlocked()) {
    throw new Error('DEFERRED:locked')
  }

  const app = (await loadApp()) ?? {}
  const migrated = {}
  for (const k of stillInConfig) migrated[k] = config[k]

  await saveApp({ ...app, ...migrated })

  const cleanConfig = { ...config }
  for (const k of stillInConfig) delete cleanConfig[k]
  await saveConfig(cleanConfig)

  return true
}

async function cleanupDeprecatedFields() {
  const config = await loadConfig()
  if (!config) return false

  const present = DEPRECATED_FIELDS.filter((k) => k in config)
  if (present.length === 0) return false

  const cleanConfig = { ...config }
  for (const k of present) delete cleanConfig[k]
  await saveConfig(cleanConfig)
  return true
}

// One run at a time. Callers must wait for it before they load the private store.
let lastRun = Promise.resolve()
export function migrateIfNeeded() {
  const run = lastRun.then(async () => {
    const result = await migrateFields()
    await removeLegacyCopies()
    return result
  })
  lastRun = run.catch(() => {})
  return run
}

async function migrateFields() {
  const meta = await loadMeta()
  const currentVersion = meta?.migrationVersion ?? 0

  if (currentVersion >= MIGRATION_VERSION) {
    return { status: 'skipped' }
  }

  if (currentVersion >= 1) {
    try {
      await moveEncryptedFieldsFromConfig()
      await cleanupDeprecatedFields()
      await saveMeta({ ...meta, migrationVersion: MIGRATION_VERSION })
      return { status: 'complete' }
    } catch (err) {
      if (String(err?.message) === 'DEFERRED:locked') {
        return { status: 'config-only' }
      }
      throw err
    }
  }

  const legacyState = await readLegacy()
  if (!legacyState) {
    await saveMeta({ ...meta, migrationVersion: MIGRATION_VERSION })
    return { status: 'no-legacy' }
  }

  if (!(await loadConfig())) {
    await saveConfig(pick(legacyState, PLAINTEXT_KEYS))
  }

  if (await loadApp()) {
    await renameLegacy()
    await saveMeta({ ...meta, migrationVersion: MIGRATION_VERSION })
    return { status: 'complete' }
  }

  const canEncrypt = !hasPasscode() || isUnlocked()
  if (!canEncrypt) {
    return { status: 'config-only' }
  }

  await saveApp(pick(legacyState, ENCRYPTED_KEYS))
  await renameLegacy()
  await saveMeta({ ...meta, migrationVersion: MIGRATION_VERSION })
  return { status: 'complete' }
}

let unsubscribe = null
export function watchForUnlockAndMigrate() {
  if (unsubscribe) return unsubscribe
  unsubscribe = subscribeLockState(({ unlocked }) => {
    if (!unlocked) return
    migrateIfNeeded().catch((err) => {
      console.error('[settings-migration] retry failed:', err)
    })
  })
  return unsubscribe
}

export async function resetMigrationForTesting() {
  const migrated = await get(LEGACY_RENAMED_KEY)
  await clearAllSettings()
  if (migrated) await set(LEGACY_KEY, migrated)
  console.log('[settings-migration] reset. Reload to re-run migration.')
}

if (import.meta.env?.DEV && typeof window !== 'undefined') {
  window.__resetMigration = resetMigrationForTesting
}
