import { deflateRawSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { defaultConfig } from '../schema/scene'
import { decodeConfig, encodeConfig } from './codec'

describe('share codec', () => {
  it('round-trips a config', async () => {
    const cfg = defaultConfig()
    cfg.greeting.message = '聖誕快樂 🎄 メリークリスマス'
    expect(await decodeConfig(await encodeConfig(cfg))).toEqual(cfg)
  })
  it('returns null for garbage and invalid configs', async () => {
    expect(await decodeConfig('z!!!')).toBeNull()
    expect(await decodeConfig('q' + 'abc')).toBeNull()
    const notConfig = 'z' + deflateRawSync(Buffer.from(JSON.stringify({ hello: 1 }))).toString('base64url')
    expect(await decodeConfig(notConfig)).toBeNull()
  })
  it('refuses decompression bombs', async () => {
    const bomb = 'z' + deflateRawSync(Buffer.alloc(10_000_000)).toString('base64url') // ~13k chars → 10 MB
    expect(bomb.length).toBeLessThan(24_000)
    expect(await decodeConfig(bomb)).toBeNull()
  })
})
