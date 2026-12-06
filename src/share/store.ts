/**
 * Share storage.
 *  - Firestore (free Spark plan) via REST when VITE_FIREBASE_* env vars are set → short URL ?g=<id>
 *  - Otherwise the whole config is encoded into the URL hash → #d=<payload>
 * Every share is an immutable snapshot (rules forbid update/delete/list).
 */
import { MAX_PAYLOAD_BYTES, parseConfig, type SceneConfig } from '../schema/scene'
import { decodeConfig, encodeConfig } from './codec'

const PROJECT = import.meta.env.VITE_FIREBASE_PROJECT_ID
const API_KEY = import.meta.env.VITE_FIREBASE_API_KEY
export const remoteEnabled = Boolean(PROJECT && API_KEY)

const ID_ALPHABET = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'

/** Cryptographically secure, non-sequential id (10 chars ≈ 58 bits). */
export function newId(len = 10): string {
  const bytes = crypto.getRandomValues(new Uint8Array(len))
  let id = ''
  for (const b of bytes) id += ID_ALPHABET[b % ID_ALPHABET.length]
  return id
}

const docsUrl = () => `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/globes`

export async function saveShare(cfg: SceneConfig): Promise<string> {
  const base = `${location.origin}${location.pathname}`
  if (!remoteEnabled) return `${base}#d=${await encodeConfig(cfg)}`

  const json = JSON.stringify(cfg)
  if (new TextEncoder().encode(json).byteLength > MAX_PAYLOAD_BYTES) throw new Error('payload too large')
  const id = newId()
  const res = await fetch(`${docsUrl()}?documentId=${id}&key=${API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fields: {
        v: { integerValue: String(cfg.schemaVersion) },
        config: { stringValue: json },
        createdAt: { timestampValue: new Date().toISOString() },
      },
    }),
  })
  if (!res.ok) {
    // Remote failed (quota, network): still give the user a working link.
    console.warn('[share] remote save failed, falling back to URL encoding', res.status)
    return `${base}#d=${await encodeConfig(cfg)}`
  }
  return `${base}?g=${id}`
}

export type ShareRef = { kind: 'remote'; id: string } | { kind: 'inline'; data: string }

export function readShareRef(loc: Location = location): ShareRef | null {
  const id = new URLSearchParams(loc.search).get('g')
  if (id && /^[A-Za-z0-9]{6,24}$/.test(id)) return { kind: 'remote', id }
  const m = loc.hash.length <= 24_100 ? loc.hash.match(/^#d=([A-Za-z0-9_-]+)$/) : null
  if (m?.[1]) return { kind: 'inline', data: m[1] }
  return null
}

export async function loadShare(ref: ShareRef): Promise<SceneConfig | null> {
  if (ref.kind === 'inline') return decodeConfig(ref.data)
  if (!remoteEnabled) return null
  try {
    const res = await fetch(`${docsUrl()}/${ref.id}?key=${API_KEY}`)
    if (!res.ok) return null
    const doc = (await res.json()) as { fields?: { config?: { stringValue?: string } } }
    const raw = doc.fields?.config?.stringValue
    return raw && raw.length <= MAX_PAYLOAD_BYTES ? parseConfig(JSON.parse(raw)) : null
  } catch {
    return null
  }
}
