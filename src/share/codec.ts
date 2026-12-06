/** Compact URL-safe encoding of a config, used as the zero-backend fallback (#d=...). */
import { MAX_PAYLOAD_BYTES, parseConfig, type SceneConfig } from '../schema/scene'

function toB64Url(bytes: Uint8Array): string {
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromB64Url(s: string): Uint8Array {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

/** Max token length accepted from a URL (a max-size payload compresses well below this). */
export const MAX_TOKEN_CHARS = 24_000

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream, limit = Infinity): Promise<Uint8Array> {
  const reader = new Blob([bytes as BlobPart]).stream().pipeThrough(stream).getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    // Abort early: a tiny token could otherwise inflate to hundreds of MB (decompression bomb).
    if (total > limit) {
      await reader.cancel()
      throw new Error('payload too large')
    }
    chunks.push(value)
  }
  const out = new Uint8Array(total)
  let o = 0
  for (const c of chunks) (out.set(c, o), (o += c.byteLength))
  return out
}

const hasCompression = () => typeof CompressionStream !== 'undefined'

export async function encodeConfig(cfg: SceneConfig): Promise<string> {
  const raw = new TextEncoder().encode(JSON.stringify(cfg))
  if (raw.byteLength > MAX_PAYLOAD_BYTES) throw new Error('payload too large')
  if (hasCompression()) return 'z' + toB64Url(await pipe(raw, new CompressionStream('deflate-raw')))
  return 'j' + toB64Url(raw)
}

export async function decodeConfig(token: string): Promise<SceneConfig | null> {
  try {
    if (token.length > MAX_TOKEN_CHARS) return null
    const kind = token[0]
    let bytes = fromB64Url(token.slice(1))
    if (kind === 'z') bytes = await pipe(bytes, new DecompressionStream('deflate-raw'), MAX_PAYLOAD_BYTES)
    else if (kind !== 'j') return null
    if (bytes.byteLength > MAX_PAYLOAD_BYTES) return null
    return parseConfig(JSON.parse(new TextDecoder().decode(bytes)))
  } catch {
    return null
  }
}
