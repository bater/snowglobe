import * as THREE from 'three'
import { describe, expect, it, vi } from 'vitest'
import { GLOBE_R, GROUND_Y } from './builders'
import { SnowSystem } from './snow'
import { mulberry32 } from './util'

vi.mock('./util', async (orig) => ({ ...(await orig<typeof import('./util')>()), snowTexture: () => new THREE.Texture() }))

describe('SnowSystem', () => {
  it.each(['soft', 'crystal', 'glitter'] as const)('keeps every %s flake inside the glass, even through shakes and frame hitches', (style) => {
    const snow = new SnowSystem(600, mulberry32(42), style)
    const pos = snow.points.geometry.attributes.position!.array as Float32Array
    const rng = mulberry32(7)
    let t = 0
    let worst = 0
    for (let step = 0; step < 1500; step++) {
      if (step % 300 === 0) snow.shake(1 + rng() * 2)
      const dt = rng() < 0.05 ? 0.05 : 1 / 60
      t += dt
      snow.update(t, dt)
      for (let i = 0; i < pos.length; i += 3) {
        const r = Math.hypot(pos[i]!, pos[i + 1]!, pos[i + 2]!)
        worst = Math.max(worst, r)
        expect(pos[i + 1]!).toBeGreaterThanOrEqual(GROUND_Y)
      }
    }
    expect(worst).toBeLessThan(GLOBE_R * 0.95)
  })
})
