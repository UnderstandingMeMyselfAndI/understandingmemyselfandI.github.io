// Encrypted settings storage in ummi-db/settings.
// Keys:
//   'config' — plaintext JSON of non-sensitive fields
//   'app'    — encrypted JSON of sensitive fields
//   'daysCounter' — encrypted, see daysCounterStorage.js
//   'units' — encrypted, see unitsStorage.js
//   'urgeLog', 'slipPlan', 'futureMe' — encrypted, see recoveryStorage.js
//   'quiz' — encrypted, see quizStorage.js
//   'wheelHistory.imported' — encrypted, short-lived, see migrateKeyvalToSettings.js
//   '_meta'  — migration bookkeeping (plaintext)

import { decryptJson, encryptJson } from './crypto'
import { ensureKey, isDryRun } from './securityGate'
import { SETTINGS_STORE, promisify, withStore } from './db'
import { updateStorageUsage } from './storageQuota'
import { clearPlaintextData } from './plaintextData'

const CONFIG_KEY = 'config'
const APP_KEY = 'app'
const META_KEY = '_meta'

async function readRecord(key) {
  return withStore(SETTINGS_STORE, 'readonly', (s) => promisify(s.get(key)), {
    dryRun: isDryRun(),
  })
}

async function putRecord(record) {
  await withStore(SETTINGS_STORE, 'readwrite', (s) => promisify(s.put(record)), {
    dryRun: isDryRun(),
  })
}

async function deleteRecord(key) {
  await withStore(SETTINGS_STORE, 'readwrite', (s) => promisify(s.delete(key)), {
    dryRun: isDryRun(),
  })
}

// Before a save replaces a record that this key cannot open, keep a copy of it.
async function keepIfUnreadable(recordKey, key) {
  const record = await readRecord(recordKey)
  if (!record) return
  try {
    await decryptJson(key, record.payload)
  } catch {
    await putRecord({ ...record, key: `${recordKey}.unreadable.${Date.now()}` })
  }
}

export async function loadConfig() {
  const record = await readRecord(CONFIG_KEY)
  return record?.value ?? null
}

export async function saveConfig(config) {
  await putRecord({ key: CONFIG_KEY, value: config })
}

export async function loadApp() {
  const record = await readRecord(APP_KEY)
  if (!record) return null
  try {
    const key = await ensureKey()
    return await decryptJson(key, record.payload)
  } catch {
    return null
  }
}

// One save at a time, so an older one cannot finish last and replace a newer one.
let lastAppSave = Promise.resolve()

export function saveApp(app) {
  const save = lastAppSave.then(() => savePrivate(APP_KEY, app))
  lastAppSave = save.catch(() => {})
  return save
}

/** Returns null if there is no such record or it cannot be opened. Throws while locked. */
export async function loadPrivate(recordKey) {
  const key = await ensureKey()
  const record = await readRecord(recordKey)
  if (!record) return null
  try {
    return await decryptJson(key, record.payload)
  } catch {
    return null
  }
}

export async function savePrivate(recordKey, value) {
  const key = await ensureKey()
  const payload = await encryptJson(key, value)
  await keepIfUnreadable(recordKey, key)
  await putRecord({ key: recordKey, payload })
  await updateStorageUsage()
}

export async function deletePrivate(recordKey) {
  await deleteRecord(recordKey)
}

export async function deleteApp() {
  await deleteRecord(APP_KEY)
  await updateStorageUsage()
}

export async function loadMeta() {
  const record = await readRecord(META_KEY)
  return record?.value ?? {}
}

export async function saveMeta(meta) {
  await putRecord({ key: META_KEY, value: meta })
}

/** Saves, reads back and compares. Use it before deleting another copy of the data. */
export async function savePrivateVerified(recordKey, value) {
  await savePrivate(recordKey, value)
  if (JSON.stringify(await loadPrivate(recordKey)) !== JSON.stringify(value)) {
    throw new Error('The encrypted copy does not match.')
  }
}

export async function clearAllSettings() {
  // First, so that an interruption cannot leave old data to be imported again.
  await clearPlaintextData()
  await withStore(SETTINGS_STORE, 'readwrite', (s) => promisify(s.clear()), {
    dryRun: isDryRun(),
  })
  await updateStorageUsage()
}
