import { describe, expect, it } from 'vitest'
import { base64ToBytes, bytesToBase64, checkVerifier, decryptJson, deriveKey, encryptJson, makeVerifier } from '../crypto'

const salt = new Uint8Array(16).fill(7)
const message = { title: 'Café, naïve, Zoë', note: '30 days 🎉💜', list: [1, null, true] }

function flipFirstByte(base64) {
  const bytes = base64ToBytes(base64)
  bytes[0] ^= 1
  return bytesToBase64(bytes)
}

describe('encryptJson and decryptJson', () => {
  it('returns the same data, including accents and emoji', async () => {
    const key = await deriveKey('246810', salt)
    expect(await decryptJson(key, await encryptJson(key, message))).toEqual(message)
  })

  it('handles text longer than one base64 chunk', async () => {
    const key = await deriveKey('246810', salt)
    const long = 'é🎉'.repeat(20000)
    expect(await decryptJson(key, await encryptJson(key, long))).toBe(long)
  })

  it('rejects the wrong key', async () => {
    const blob = await encryptJson(await deriveKey('246810', salt), message)
    await expect(decryptJson(await deriveKey('135790', salt), blob)).rejects.toThrow()
  })

  it.each(['ct', 'iv'])('rejects a changed %s', async (part) => {
    const key = await deriveKey('246810', salt)
    const blob = await encryptJson(key, message)
    await expect(decryptJson(key, { ...blob, [part]: flipFirstByte(blob[part]) })).rejects.toThrow()
  })

  it('rejects a missing record or an unknown version', async () => {
    const key = await deriveKey('246810', salt)
    const blob = await encryptJson(key, message)
    await expect(decryptJson(key, null)).rejects.toThrow('Unsupported or corrupt')
    await expect(decryptJson(key, { ...blob, v: 99 })).rejects.toThrow('Unsupported or corrupt')
  })

  it('gives different output each time for the same input', async () => {
    const key = await deriveKey('246810', salt)
    const blobs = await Promise.all(Array.from({ length: 20 }, () => encryptJson(key, message)))
    expect(new Set(blobs.map((blob) => blob.iv)).size).toBe(20)
    expect(new Set(blobs.map((blob) => blob.ct)).size).toBe(20)
  })
})

it('the passcode verifier accepts only the right key', async () => {
  const key = await deriveKey('246810', salt)
  const verifier = await makeVerifier(key)
  expect(await checkVerifier(key, verifier)).toBe(true)
  expect(await checkVerifier(await deriveKey('135790', salt), verifier)).toBe(false)
})
