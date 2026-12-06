import * as THREE from 'three'
import { GLOBE_R, GROUND_Y } from './builders'
import { snowflakeTexture, type Rng } from './util'

const INNER_R = GLOBE_R * 0.94
const FLOOR = GROUND_Y + 0.015

/** Points-based snowfall constrained to the inside of the globe, with "shake" agitation. */
export class SnowSystem {
  readonly points: THREE.Points
  private pos: Float32Array
  private vel: Float32Array
  private phase: Float32Array
  private fall: Float32Array
  private rng: Rng

  constructor(count: number, rng: Rng) {
    this.rng = rng
    this.pos = new Float32Array(count * 3)
    this.vel = new Float32Array(count * 3)
    this.phase = new Float32Array(count)
    this.fall = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      this.spawn(i, false)
      this.phase[i] = rng() * Math.PI * 2
      this.fall[i] = 0.07 + rng() * 0.1
      this.vel[i * 3 + 1] = -this.fall[i]!
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3))
    const mat = new THREE.PointsMaterial({
      size: 0.05,
      map: snowflakeTexture(),
      transparent: true,
      depthWrite: false,
      sizeAttenuation: true,
      color: '#ffffff',
    })
    this.points = new THREE.Points(geo, mat)
    this.points.renderOrder = 2
    this.points.frustumCulled = false
  }

  private spawn(i: number, top: boolean) {
    const r = this.rng
    for (;;) {
      const x = (r() * 2 - 1) * INNER_R
      const z = (r() * 2 - 1) * INNER_R
      // The column at (x, z) must reach the floor inside the sphere (FLOOR is below the center, so
      // comparing yTop against it alone would accept points outside the glass, at y = 0).
      const rr = x * x + z * z
      if (rr + (FLOOR + 0.05) ** 2 >= INNER_R ** 2) continue
      const yTop = Math.sqrt(INNER_R ** 2 - rr)
      const y = top ? yTop * (0.6 + r() * 0.4) : FLOOR + r() * (yTop - FLOOR)
      this.pos.set([x, y, z], i * 3)
      return
    }
  }

  shake(strength = 1) {
    const r = this.rng
    for (let i = 0; i < this.phase.length; i++) {
      this.vel[i * 3] = (r() * 2 - 1) * 1.6 * strength
      this.vel[i * 3 + 1] = (0.4 + r() * 1.8) * strength
      this.vel[i * 3 + 2] = (r() * 2 - 1) * 1.6 * strength
    }
  }

  update(t: number, dt: number) {
    const p = this.pos
    const v = this.vel
    const k = Math.min(1, dt * 1.4) // drag toward terminal velocity
    for (let i = 0; i < this.phase.length; i++) {
      const j = i * 3
      const sway = Math.sin(t * 0.9 + this.phase[i]!) * 0.05
      v[j] = v[j]! + (sway - v[j]!) * k
      v[j + 1] = v[j + 1]! + (-this.fall[i]! - v[j + 1]!) * k
      v[j + 2] = v[j + 2]! + (Math.cos(t * 0.7 + this.phase[i]!) * 0.04 - v[j + 2]!) * k
      p[j] = p[j]! + v[j]! * dt
      p[j + 1] = p[j + 1]! + v[j + 1]! * dt
      p[j + 2] = p[j + 2]! + v[j + 2]! * dt
      const d2 = p[j]! ** 2 + p[j + 1]! ** 2 + p[j + 2]! ** 2
      if (d2 > INNER_R * INNER_R) {
        const s = INNER_R / Math.sqrt(d2)
        p[j] = p[j]! * s
        p[j + 1] = p[j + 1]! * s
        p[j + 2] = p[j + 2]! * s
        v[j] = -v[j]! * 0.4
        v[j + 1] = -v[j + 1]! * 0.4
        v[j + 2] = -v[j + 2]! * 0.4
      }
      if (p[j + 1]! < FLOOR) {
        if (v[j + 1]! < -0.5) {
          p[j + 1] = FLOOR
          v[j + 1] = -v[j + 1]! * 0.3
        } else this.spawn(i, true)
      }
    }
    ;(this.points.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true
  }
}
