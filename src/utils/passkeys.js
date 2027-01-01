// src/utils/passkeys.js
// Passkeys for biometric unlock. Replaces two steps of keystore-kit's browserWebAuthn(), because that
// turns down phones that do have secure keys (the WebAuthn PRF extension). The encryption is unchanged.

import { browserWebAuthn } from 'keystore-kit'

const TIMEOUT = 60_000
const randomBytes = (length) => crypto.getRandomValues(new Uint8Array(length))
const toBase64 = (buffer) => btoa(String.fromCharCode(...new Uint8Array(buffer)))
const fromBase64 = (text) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0))

// The id of the passkey this device already has, which is not secret. Turning biometrics off does not
// delete the passkey from the phone, so turning them on again uses it instead of making another.
const MADE_BEFORE = 'ummi.passkey.id'

function rememberPasskey(credId) {
  try {
    if (credId) localStorage.setItem(MADE_BEFORE, credId)
    else localStorage.removeItem(MADE_BEFORE)
  } catch {
    /* localStorage is blocked, so the next time makes a new passkey */
  }
}

function takeRememberedPasskey() {
  try {
    const credId = localStorage.getItem(MADE_BEFORE)
    // Forgotten until getPRF() works with it: if it was deleted from the phone, trying again makes a new one.
    rememberPasskey(null)
    return credId
  } catch {
    return null
  }
}

export function passkeys() {
  return {
    ...browserWebAuthn(),

    async createCredential(rpId, rpName) {
      const existing = takeRememberedPasskey()
      if (existing) return { credId: existing, prfEnabled: true }

      const credential = await navigator.credentials.create({
        publicKey: {
          challenge: randomBytes(32),
          rp: { name: rpName, id: rpId },
          user: { id: randomBytes(16), name: 'keystore-user', displayName: 'Keystore User' },
          pubKeyCredParams: [{ alg: -7, type: 'public-key' }],
          authenticatorSelection: {
            authenticatorAttachment: 'platform',
            userVerification: 'required',
            // Ask for a full passkey. With "preferred", the phone may pick an older kind of key instead.
            residentKey: 'required',
            requireResidentKey: true,
          },
          extensions: { prf: {} },
          timeout: TIMEOUT,
        },
      })
      if (!credential) return null
      // Samsung Pass does not say here that it has secure keys, but gives one when the passkey is used.
      // So always go on to ask for the key: only getPRF() can tell, and without a key nothing is saved.
      const credId = toBase64(credential.rawId)
      rememberPasskey(credId)
      return { credId, prfEnabled: true }
    },

    // Throws when the person cancels or is not recognised, so that is not mistaken for a phone without
    // secure keys. Returns null only if the phone answered without a key.
    async getPRF(credId, salt) {
      const assertion = await navigator.credentials.get({
        publicKey: {
          challenge: randomBytes(32),
          allowCredentials: [{ id: fromBase64(credId), type: 'public-key', transports: ['internal'] }],
          userVerification: 'required',
          extensions: { prf: { eval: { first: salt } } },
          timeout: TIMEOUT,
        },
      })
      const key = assertion?.getClientExtensionResults().prf?.results?.first ?? null
      rememberPasskey(key && credId)
      return key
    },
  }
}
