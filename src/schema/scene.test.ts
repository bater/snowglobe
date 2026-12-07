import { describe, expect, it } from 'vitest'
import { defaultConfig, parseConfig } from './scene'

describe('scene schema', () => {
  it('accepts the default config', () => {
    expect(parseConfig(defaultConfig())).toEqual(defaultConfig())
  })
  it('rejects unknown track, bad ranges, duplicates and future versions', () => {
    const bad = (mut: (c: ReturnType<typeof defaultConfig>) => void) => {
      const c = defaultConfig()
      mut(c)
      return parseConfig(c)
    }
    expect(bad((c) => ((c.music as { trackId: string }).trackId = 'nope'))).toBeNull()
    expect(bad((c) => (c.scene.environment.snowIntensity = 2))).toBeNull()
    expect(bad((c) => c.scene.accessories.push({ type: 'santa' }, { type: 'santa' }))).toBeNull()
    expect(bad((c) => ((c as { schemaVersion: number }).schemaVersion = 2))).toBeNull()
  })
  it('drops accessory types from newer builds instead of failing', () => {
    const c = defaultConfig() as unknown as { scene: { accessories: unknown[] } }
    c.scene.accessories.push({ type: 'unicorn' })
    expect(parseConfig(c)?.scene.accessories.map((a) => a.type)).not.toContain('unicorn')
  })
  it('sanitizes greeting text', () => {
    const c = defaultConfig()
    c.greeting.to = 'Mei\u0000\u0007'
    c.greeting.message = 'Hi\nthere' + 'x'.repeat(400)
    const out = parseConfig(c)!
    expect(out.greeting.to).toBe('Mei')
    expect(out.greeting.message.startsWith('Hi\nthere')).toBe(true)
    expect(out.greeting.message.length).toBe(280)
  })
})

describe('v2 accessories', () => {
  it('accepts carousel, cottage, shooting-star and elves', () => {
    const c = defaultConfig()
    c.scene.accessories.push({ type: 'carousel' }, { type: 'cottage' }, { type: 'shooting-star' }, { type: 'elves' })
    expect(parseConfig(c)?.scene.accessories).toHaveLength(8)
  })
  it('still opens v1 links unchanged', () => {
    const v1 = JSON.parse(JSON.stringify(defaultConfig()))
    expect(parseConfig(v1)).toEqual(defaultConfig())
  })
  it('snow style is optional and validated', () => {
    const c = defaultConfig()
    expect(c.scene.environment.snowStyle).toBeUndefined()
    c.scene.environment.snowStyle = 'crystal'
    expect(parseConfig(c)?.scene.environment.snowStyle).toBe('crystal')
    expect(parseConfig({ ...c, scene: { ...c.scene, environment: { ...c.scene.environment, snowStyle: 'lava' } } })).toBeNull()
  })
})

describe('sleigh', () => {
  it('accepts a sleigh with speed and rejects out-of-range speed', () => {
    const c = defaultConfig()
    c.scene.accessories = [{ type: 'sleigh', speed: 1.2 }]
    expect(parseConfig(c)).not.toBeNull()
    c.scene.accessories = [{ type: 'sleigh', speed: 9 }]
    expect(parseConfig(c)).toBeNull()
  })
})

describe('globe capacity', () => {
  it('only the large globe holds every piece, and the default scene fits its globe', async () => {
    const { CAPACITY } = await import('./scene')
    expect(CAPACITY.small).toBeLessThan(CAPACITY.medium)
    expect(CAPACITY.medium).toBeLessThan(CAPACITY.large)
    expect(CAPACITY.large).toBe(12) // every accessory type
    const d = defaultConfig()
    expect(d.scene.accessories.length).toBeLessThanOrEqual(CAPACITY[d.scene.globe.size])
  })
})
