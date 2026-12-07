import * as THREE from 'three'
import { GLOBE_R, GROUND_Y } from './builders'
import { snowTexture, type Rng, type SnowTex } from './util'

const INNER_R = GLOBE_R * 0.94
const FLOOR = GROUND_Y + 0.015

export type SnowStyle = 'soft' | 'crystal' | 'glitter'

interface Layer {
  share: number // fraction of all particles
  tex: SnowTex
  size: number
  fall: number // fall-speed multiplier (big flakes drift down slower)
  color?: string
  spin?: number // radians/s, rotates the whole layer's sprite
  twinkle?: number // opacity flicker speed
  additive?: boolean
}

const STYLES: Record<SnowStyle, Layer[]> = {
  soft: [{ share: 1, tex: 'dot', size: 0.05, fall: 1 }],
  crystal: [
    { share: 0.62, tex: 'dot', size: 0.03, fall: 1.1 },
    { share: 0.26, tex: 'flakeB', size: 0.16, fall: 0.7, spin: 0.35 },
    { share: 0.12, tex: 'flakeA', size: 0.26, fall: 0.55, spin: -0.25 },
  ],
  glitter: [
    { share: 0.12, tex: 'sparkle', size: 0.5, fall: 0.55, color: '#fff3cc', twinkle: 3.1, additive: true, spin: 0.6 },
    { share: 0.18, tex: 'sparkle', size: 0.34, fall: 0.65, color: '#ffbb3d', twinkle: 4.3, additive: true, spin: -0.8 },
    { share: 0.7, tex: 'dot', size: 0.045, fall: 0.9, color: '#ffd77a', twinkle: 2.2, additive: true },
  ],
}

/** Points-based snowfall constrained to the inside of the globe, with "shake" agitation.
 *  Each style is a few layers (sprite, size, speed) drawn from one shared position buffer. */
export class SnowSystem {
  readonly object = new THREE.Group()
  readonly points: THREE.Points
  private layers: { mat: THREE.PointsMaterial; spec: Layer }[] = []
  private pos: Float32Array
  private vel: Float32Array
  private phase: Float32Array
  private fall: Float32Array
  private rng: Rng

  constructor(count: number, rng: Rng, style: SnowStyle = 'soft') {
    this.rng = rng
    const specs = STYLES[style] ?? STYLES.soft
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
    const attr = new THREE.BufferAttribute(this.pos, 3)
    let start = 0
    specs.forEach((spec, li) => {
      const n = li === specs.length - 1 ? count - start : Math.round(count * spec.share)
      for (let i = start; i < start + n; i++) {
        this.fall[i] = this.fall[i]! * spec.fall
        this.vel[i * 3 + 1] = -this.fall[i]!
      }
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', attr)
      geo.setDrawRange(start, n)
      const map = snowTexture(spec.tex)
      map.center.set(0.5, 0.5)
      const mat = new THREE.PointsMaterial({
        size: spec.size,
        map,
        transparent: true,
        depthWrite: false,
        sizeAttenuation: true,
        color: spec.color ?? '#ffffff',
        blending: spec.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      })
      const pts = new THREE.Points(geo, mat)
      pts.renderOrder = 2
      pts.frustumCulled = false
      this.object.add(pts)
      this.layers.push({ mat, spec })
      start += n
    })
    this.points = this.object.children[0] as THREE.Points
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
    for (const [li, { mat, spec }] of this.layers.entries()) {
      if (spec.spin) mat.map!.rotation = t * spec.spin
      if (spec.twinkle) mat.opacity = 0.45 + 0.55 * Math.sin(t * spec.twinkle + li * 2.1) ** 2
    }
  }
}
