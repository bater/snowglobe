/**
 * Procedural, stylized low-poly builders. Content builders use y = 0 as the snow surface.
 */
import * as THREE from 'three'
import type { SceneConfig } from '../schema/scene'
import type { ModelLibrary } from './models'
import { disposeObject, mesh, std, textTexture, woodTexture, type Built, type Rng } from './util'

export const GLOBE_R = 1.9
export const GROUND_Y = -1.15
export const BASE_TOP = -1.5
export const TRACK_R = 1.15

const thetaAt = (y: number) => Math.acos(y / GLOBE_R)
const GOLD = () => std('#d4a94f', { metalness: 1, roughness: 0.28 })

// ───────────────────────── Globe & ground ─────────────────────────

export function buildGlass(quality: 'high' | 'performance'): THREE.Mesh {
  const geo = new THREE.SphereGeometry(GLOBE_R, 96, 64, 0, Math.PI * 2, 0, thetaAt(BASE_TOP))
  const mat =
    quality === 'high'
      ? new THREE.MeshPhysicalMaterial({
          color: '#ffffff',
          metalness: 0,
          roughness: 0.02,
          transmission: 1,
          thickness: 0.18,
          ior: 1.45,
          clearcoat: 1,
          clearcoatRoughness: 0.04,
          specularIntensity: 0.7,
          envMapIntensity: 0.75,
        })
      : new THREE.MeshPhysicalMaterial({
          color: '#eaf4ff',
          metalness: 0,
          roughness: 0.04,
          transparent: true,
          opacity: 0.16,
          clearcoat: 1,
          envMapIntensity: 1.6,
        })
  // Snow particles live inside the sphere and render after it; don't let glass occlude them.
  mat.depthWrite = false
  const m = new THREE.Mesh(geo, mat)
  m.renderOrder = 1
  m.name = 'glass'
  return m
}

export function buildGround(rng: Rng): THREE.Group {
  const g = new THREE.Group()
  const snow = std('#f7f9ff', { roughness: 0.85 })
  // Curved snow wall following the inside of the sphere.
  const t0 = thetaAt(GROUND_Y)
  const wall = new THREE.SphereGeometry(GLOBE_R * 0.995, 64, 6, 0, Math.PI * 2, t0, thetaAt(BASE_TOP) - t0)
  g.add(mesh(wall, snow))
  const topR = Math.sqrt(GLOBE_R ** 2 - GROUND_Y ** 2) * 0.995
  const top = new THREE.CircleGeometry(topR, 64)
  top.rotateX(-Math.PI / 2)
  const topMesh = mesh(top, snow, 0, GROUND_Y, 0)
  topMesh.receiveShadow = true
  g.add(topMesh)
  // Soft snow drifts.
  const drift = new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2)
  for (let i = 0; i < 9; i++) {
    const a = rng() * Math.PI * 2
    const r = 0.25 + rng() * 1.05
    const d = mesh(drift, snow, Math.cos(a) * r, GROUND_Y - 0.01, Math.sin(a) * r)
    // keep the whole drift on the floor disc (radius ≈ 1.51) so it never pokes through the glass:
    // drifts near the rim get smaller instead of moving (moving them buried the front presents)
    const s = Math.max(0.04, Math.min(0.12 + rng() * 0.18, (1.42 - r) / 1.6))
    d.scale.set(s * 1.6, s * 0.35, s)
    d.rotation.y = rng() * Math.PI
    d.receiveShadow = true
    g.add(d)
  }
  // Little background pines along the back rim for a miniature-world feel.
  const pineMat = std('#1d4d3a', { flatShading: true, roughness: 0.8 })
  const snowCap = std('#ffffff', { flatShading: true, roughness: 0.9 })
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + 0.25 + (i / 6) * (Math.PI - 0.5) + (rng() - 0.5) * 0.15
    const r = 1.32 + rng() * 0.06
    const h = 0.22 + rng() * 0.18
    const pine = new THREE.Group()
    pine.add(mesh(new THREE.ConeGeometry(h * 0.38, h, 7), pineMat, 0, h / 2, 0))
    pine.add(mesh(new THREE.ConeGeometry(h * 0.16, h * 0.32, 7), snowCap, 0, h * 0.86, 0))
    pine.position.set(Math.cos(a) * r, GROUND_Y, Math.sin(a) * r)
    pine.traverse((o) => (o.castShadow = true))
    g.add(pine)
  }
  return g
}

// ───────────────────────── Base ─────────────────────────

export function buildBase(base: Pick<SceneConfig['scene']['base'], 'style'>, rng: Rng): THREE.Group {
  const g = new THREE.Group()
  const profile = [
    [0, -2.45], [1.74, -2.45], [1.8, -2.4], [1.8, -2.35], [1.75, -2.3], [1.6, -2.24],
    [1.52, -2.12], [1.46, -1.9], [1.4, -1.7], [1.34, -1.6], [1.3, -1.54], [1.2, -1.5], [0, -1.5],
  ].map(([x, y]) => new THREE.Vector2(x!, y!))
  const geo = new THREE.LatheGeometry(profile, 96)
  let mat: THREE.Material
  if (base.style === 'wood') {
    const tex = woodTexture(rng)
    mat = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.25 })
  } else if (base.style === 'red') {
    mat = new THREE.MeshPhysicalMaterial({ color: '#8f1424', roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08 })
  } else {
    mat = std('#d8b25a', { metalness: 1, roughness: 0.22 })
  }
  const body = mesh(geo, mat)
  body.castShadow = body.receiveShadow = true
  g.add(body)

  const trimMat = base.style === 'gold' ? std('#5a1020', { roughness: 0.4 }) : GOLD()
  const trim1 = mesh(new THREE.TorusGeometry(1.315, 0.022, 10, 96), trimMat, 0, -1.57, 0)
  trim1.rotation.x = Math.PI / 2
  const trim2 = mesh(new THREE.TorusGeometry(1.79, 0.024, 10, 96), trimMat, 0, -2.375, 0)
  trim2.rotation.x = Math.PI / 2
  g.add(trim1, trim2)

  return g
}

/** Engraved plaque on the base — separate from buildBase so typing doesn't rebuild the whole base. */
export function buildPlaque(base: SceneConfig['scene']['base']): THREE.Group {
  const g = new THREE.Group()
  if (base.engraving.trim()) {
    const bg = base.style === 'gold' ? '#5a1020' : '#d9b862'
    const fg = base.style === 'gold' ? '#f3dfa6' : '#3b2410'
    const plaqueMat = new THREE.MeshStandardMaterial({
      map: textTexture(base.engraving.trim(), bg, fg),
      metalness: base.style === 'gold' ? 0.1 : 0.85,
      roughness: 0.35,
    })
    const plaque = new THREE.CylinderGeometry(1.478, 1.53, 0.22, 48, 1, true, -0.42, 0.84)
    g.add(mesh(plaque, plaqueMat, 0, -1.98, 0))
  }
  return g
}

// ───────────────────────── Tree ─────────────────────────

export function buildTree(variant: 'classic' | 'snowy' | 'pine', rng: Rng): Built {
  const g = new THREE.Group()
  g.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.22, 8), std('#5b3a22'), 0, 0.11, 0))

  const tiers = variant === 'pine' ? 6 : 4
  const green = variant === 'pine' ? '#1c5a4a' : variant === 'snowy' ? '#1d5b3b' : '#1f6d3c'
  const tierInfo: Array<{ r: number; y: number; h: number }> = []
  for (let i = 0; i < tiers; i++) {
    const r = variant === 'pine' ? 0.46 - i * 0.068 : 0.64 - i * 0.135
    const h = variant === 'pine' ? 0.42 : 0.5
    const y = (variant === 'pine' ? 0.22 + i * 0.22 : 0.22 + i * 0.28) + h / 2
    const geo = new THREE.ConeGeometry(r, h, 11, 3)
    if (variant === 'snowy') {
      const col = new THREE.Color()
      const colors: number[] = []
      const pos = geo.attributes.position!
      for (let v = 0; v < pos.count; v++) {
        const up = pos.getY(v) / h + 0.5
        col.set(rng() < 0.25 + up * 0.35 ? '#f4f8ff' : green)
        colors.push(col.r, col.g, col.b)
      }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    }
    const tier = mesh(
      geo,
      std(variant === 'snowy' ? '#ffffff' : green, { flatShading: true, roughness: 0.75, vertexColors: variant === 'snowy' }),
      0,
      y,
      0,
    )
    tier.rotation.y = rng() * Math.PI
    g.add(tier)
    tierInfo.push({ r, y: y - h / 2, h })
  }
  const topY = tierInfo[tiers - 1]!.y + tierInfo[tiers - 1]!.h

  // Ornaments
  const palette = ['#c8102e', '#e8c35a', '#d9dde4', '#2a5bd7', '#b0105a']
  const ornGeo = new THREE.SphereGeometry(0.034, 12, 8)
  const ornMats = palette.map((c) => std(c, { metalness: 0.7, roughness: 0.18 }))
  for (const t of tierInfo) {
    const n = Math.round(4 + t.r * 7)
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + rng() * 0.4
      const lift = 0.04 + rng() * 0.12
      const rr = t.r * (1 - lift / t.h) * 0.97
      g.add(mesh(ornGeo, ornMats[Math.floor(rng() * ornMats.length)]!, Math.cos(a) * rr, t.y + lift, Math.sin(a) * rr))
    }
  }

  // Fairy lights on a spiral, three twinkle groups.
  const lightGeo = new THREE.SphereGeometry(0.016, 8, 6)
  const lightMats = ['#ffd27a', '#fff1c9', '#ffb35c'].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.5 }),
  )
  const N = variant === 'pine' ? 70 : 60
  const bottom = 0.25
  for (let i = 0; i < N; i++) {
    const f = i / N
    const y = bottom + f * (topY - bottom - 0.1)
    // radius of silhouette at height y (approx. envelope of tiers)
    const tier = tierInfo.find((t) => y >= t.y && y <= t.y + t.h) ?? tierInfo[0]!
    const r = tier.r * (1 - (y - tier.y) / tier.h) * 0.92 + 0.012
    const a = f * Math.PI * 2 * (variant === 'pine' ? 7 : 5)
    g.add(mesh(lightGeo, lightMats[i % 3]!, Math.cos(a) * r, y, Math.sin(a) * r))
  }

  // Star
  const shape = new THREE.Shape()
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2
    const r = i % 2 === 0 ? 0.11 : 0.045
    if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r)
    else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r)
  }
  const starGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.025, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 })
  starGeo.center()
  const star = mesh(starGeo, std('#ffd35a', { emissive: '#ffb020', emissiveIntensity: 1.2, metalness: 0.6, roughness: 0.3 }), 0, topY + 0.07, 0)
  g.add(star)

  g.scale.setScalar(1.08)
  let pulse = 0
  return {
    object: g,
    update: (t, dt) => {
      star.rotation.y = t * 0.6
      pulse = Math.max(0, pulse - dt * 3)
      lightMats.forEach((m, i) => {
        m.emissiveIntensity = (0.9 + 0.6 * Math.sin(t * 2.2 + i * 2.1)) * lightBoost + pulse * (i === 0 ? 2.5 : 1.2)
      })
    },
    pulse: () => (pulse = 1),
  }
}
/**
 * Dress a plain GLB tree (pine) with a gold star and twinkling fairy lights spiralling around
 * its silhouette, so it matches the decorated variants and pulses with the music.
 */
/**
 * Glowing ornament balls spread evenly all the way round a GLB tree (Kenney's trees are only
 * decorated on one side). Golden-angle spiral so every view looks full; they twinkle and flash
 * with the music.
 */
export function addBaubles(holder: THREE.Object3D, count = 42): Built {
  const box = new THREE.Box3().setFromObject(holder)
  const h = box.max.y
  const r = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2
  const cx = (box.max.x + box.min.x) / 2
  const cz = (box.max.z + box.min.z) / 2
  const colors = ['#ff4b4b', '#ffd34d', '#5fb6ff', '#ff8fd0', '#fff1c9', '#7be08a']
  const mats = colors.map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.8, roughness: 0.25, metalness: 0.3 }))
  const rad = Math.max(0.02, h * 0.02)
  const geo = new THREE.SphereGeometry(rad, 12, 8)
  const balls = new THREE.Group()
  const GOLDEN = Math.PI * (3 - Math.sqrt(5))
  // The tiers aren't a smooth cone, so find the real surface: cast a ray in toward the trunk and
  // hang the ball where it hits (slightly proud of the needles), never buried inside a tier.
  holder.updateMatrixWorld(true)
  const ray = new THREE.Raycaster()
  const origin = new THREE.Vector3()
  const dir = new THREE.Vector3()
  const normal = new THREE.Vector3()
  for (let i = 0; i < count; i++) {
    const f = 0.2 + (i / count) * 0.6 // trunk top .. below the star
    const a = i * GOLDEN
    origin.set(cx + Math.cos(a) * r * 2, h * f, cz + Math.sin(a) * r * 2)
    dir.set(-Math.cos(a), -0.15, -Math.sin(a)).normalize() // a little downward: lands on tier rims
    ray.set(origin, dir)
    const hit = ray.intersectObject(holder, true)[0]
    if (!hit) continue
    normal.copy(hit.face?.normal ?? dir.clone().negate()).transformDirection(hit.object.matrixWorld)
    const p = hit.point.addScaledVector(normal, rad * 0.55)
    balls.add(mesh(geo, mats[i % mats.length]!, p.x, p.y, p.z))
  }
  const g = new THREE.Group()
  g.add(holder, balls)
  let pulse = 0
  return {
    object: g,
    update: (t, dt) => {
      pulse = Math.max(0, pulse - dt * 3)
      mats.forEach((m, i) => (m.emissiveIntensity = (0.55 + 0.35 * Math.sin(t * 1.8 + i * 1.7)) * lightBoost + pulse * 1.4))
    },
    pulse: () => (pulse = 1),
  }
}

export function decorateGlbTree(holder: THREE.Object3D): Built {
  const box = new THREE.Box3().setFromObject(holder)
  const h = box.max.y
  const r = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2
  const lightGeo = new THREE.SphereGeometry(0.018, 8, 6)
  const mats = ['#ffd27a', '#fff1c9', '#ffb35c'].map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.5 }))
  const lights = new THREE.Group()
  const N = 54
  for (let i = 0; i < N; i++) {
    const f = i / N
    const y = h * (0.12 + f * 0.78)
    const rr = r * (1 - f * 0.92) * 0.9 + 0.02
    const a = f * Math.PI * 2 * 5
    lights.add(mesh(lightGeo, mats[i % 3]!, Math.cos(a) * rr, y, Math.sin(a) * rr))
  }
  const shape = new THREE.Shape()
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2
    const rad = i % 2 === 0 ? 0.11 : 0.045
    if (i === 0) shape.moveTo(Math.cos(a) * rad, Math.sin(a) * rad)
    else shape.lineTo(Math.cos(a) * rad, Math.sin(a) * rad)
  }
  const starGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.025, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 })
  starGeo.center()
  const star = mesh(starGeo, std('#ffd35a', { emissive: '#ffb020', emissiveIntensity: 1.2, metalness: 0.6, roughness: 0.3 }), 0, h + 0.06, 0)
  // Holder subtree is a shared GLB clone (skipped by disposeObject); keep our own meshes outside it.
  const g = new THREE.Group()
  g.add(holder, lights, star)
  let pulse = 0
  return {
    object: g,
    update: (t, dt) => {
      star.rotation.y = t * 0.6
      pulse = Math.max(0, pulse - dt * 3)
      mats.forEach((m, i) => (m.emissiveIntensity = (0.9 + 0.6 * Math.sin(t * 2.2 + i * 2.1)) * lightBoost + pulse * (i === 0 ? 2.5 : 1.2)))
    },
    pulse: () => (pulse = 1),
  }
}

/** Set by lighting (night makes the fairy lights glow brighter). */
let lightBoost = 1
export const setLightBoost = (v: number) => (lightBoost = v)
export const getLightBoost = () => lightBoost

/**
 * Recolor the red parts of a texture-atlas GLB (Kenney models share one colormap) to green,
 * leaving gold/black/white untouched. Clones materials (the GLB subtree is shared) and returns
 * a disposer for those clones.
 */
export function recolorRedToGreen(obj: THREE.Object3D): () => void {
  const clones = new Map<THREE.Material, THREE.Material>()
  obj.traverse((o) => {
    const m = o as THREE.Mesh
    if (!m.isMesh || Array.isArray(m.material)) return
    let c = clones.get(m.material)
    if (!c) {
      const mat = (m.material as THREE.MeshStandardMaterial).clone()
      mat.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <map_fragment>',
          `#include <map_fragment>
          {
            vec3 c = diffuseColor.rgb;
            if (c.r > c.g * 1.6 && c.r > c.b * 1.4 && c.r > 0.12) {
              diffuseColor.rgb = vec3(c.g * 0.55, c.r * 0.62, c.b * 0.55 + c.r * 0.18);
            }
          }`,
        )
      }
      mat.customProgramCacheKey = () => 'red-to-green'
      c = mat
      clones.set(m.material, c)
    }
    m.material = c
  })
  return () => clones.forEach((c) => c.dispose())
}

/**
 * Kenney's present is always green: tint its green paper red or yellow (the ribbon keeps its colour).
 * Materials are cached per tone and shared like the GLB's own, so nothing extra to dispose.
 */
export type GiftTone = 'green' | 'red' | 'yellow'
export const GIFT_TONES: readonly GiftTone[] = ['red', 'green', 'yellow']
const giftTints = new Map<string, THREE.Material>()
export function tintGift(obj: THREE.Object3D, tone: GiftTone): void {
  if (tone === 'green') return
  obj.traverse((o) => {
    const m = o as THREE.Mesh
    if (!m.isMesh || Array.isArray(m.material)) return
    const key = `${tone}:${m.material.uuid}`
    let c = giftTints.get(key)
    if (!c) {
      const mat = (m.material as THREE.MeshStandardMaterial).clone()
      const swap = tone === 'red' ? 'vec3(c.g * 1.35 + 0.06, c.r * 0.3, c.b * 0.35)' : 'vec3(c.g * 1.9 + 0.16, c.g * 1.5 + 0.1, c.b * 0.3)'
      mat.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <map_fragment>',
          `#include <map_fragment>
          {
            vec3 c = diffuseColor.rgb;
            if (c.g > c.r * 1.25 && c.g > c.b * 1.1 && c.g > 0.1) diffuseColor.rgb = ${swap};
          }`,
        )
      }
      mat.customProgramCacheKey = () => `gift-${tone}`
      c = mat
      giftTints.set(key, c)
    }
    m.material = c
  })
}

// ───────────────────────── Train ─────────────────────────

export function buildTrack(): THREE.Group {
  const g = new THREE.Group()
  const rail = std('#4a4f57', { metalness: 0.8, roughness: 0.35 })
  for (const r of [TRACK_R - 0.045, TRACK_R + 0.045]) {
    const t = mesh(new THREE.TorusGeometry(r, 0.009, 6, 128), rail, 0, 0.03, 0)
    t.rotation.x = Math.PI / 2
    g.add(t)
  }
  const sleeper = new THREE.BoxGeometry(0.15, 0.018, 0.035)
  const wood = std('#5a3a22', { roughness: 0.9 })
  const n = 56
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const s = mesh(sleeper, wood, Math.cos(a) * TRACK_R, 0.012, Math.sin(a) * TRACK_R)
    s.rotation.y = -a
    s.receiveShadow = true
    g.add(s)
  }
  return g
}

function wheels(g: THREE.Group, xs: number[], list: THREE.Mesh[]) {
  const geo = new THREE.CylinderGeometry(0.032, 0.032, 0.014, 12)
  const mat = std('#222', { metalness: 0.6, roughness: 0.4 })
  for (const x of xs)
    for (const z of [-0.055, 0.055]) {
      const w = mesh(geo, mat, x, 0.035, z)
      w.rotation.x = Math.PI / 2
      g.add(w)
      list.push(w)
    }
}

/**
 * @param carCount wagons behind the engine (small globe 2, medium 3, large 5)
 * @param giftCar  index of an open wagon heaped with presents, or -1 for none
 */
export function buildTrain(
  variant: 'steam-red' | 'steam-green', speed: number, rng: Rng, lib?: ModelLibrary, carCount = 2, giftCar = -1,
): Built {
  const root = new THREE.Group()
  root.add(buildTrack())
  const main = variant === 'steam-red' ? '#b3122a' : '#1f5d3a'
  const second = variant === 'steam-red' ? '#1f5d3a' : '#8f1424'
  const wheelList: THREE.Mesh[] = []
  const black = std('#1b1b1f', { roughness: 0.5, metalness: 0.4 })
  const gold = GOLD()

  const engine = new THREE.Group()
  engine.add(mesh(new THREE.BoxGeometry(0.3, 0.03, 0.11), black, 0, 0.05, 0))
  const boiler = mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.2, 16), std(main, { roughness: 0.35, metalness: 0.2 }), 0.03, 0.115, 0)
  boiler.rotation.z = Math.PI / 2
  engine.add(boiler)
  for (const x of [-0.02, 0.08]) {
    const band = mesh(new THREE.TorusGeometry(0.059, 0.006, 6, 20), gold, x, 0.115, 0)
    band.rotation.y = Math.PI / 2
    engine.add(band)
  }
  engine.add(mesh(new THREE.BoxGeometry(0.1, 0.13, 0.12), std(main, { roughness: 0.4 }), -0.11, 0.13, 0))
  engine.add(mesh(new THREE.BoxGeometry(0.13, 0.018, 0.14), black, -0.11, 0.2, 0))
  engine.add(mesh(new THREE.CylinderGeometry(0.018, 0.026, 0.07, 10), black, 0.08, 0.2, 0))
  engine.add(mesh(new THREE.SphereGeometry(0.018, 10, 8), new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd27a', emissiveIntensity: 2 }), 0.135, 0.12, 0))
  wheels(engine, [-0.1, 0, 0.09], wheelList)
  const chimneyTop = new THREE.Object3D()
  chimneyTop.position.set(0.08, 0.24, 0)
  engine.add(chimneyTop)

  const cars: THREE.Group[] = [engine]
  const giftWagons = new Set<THREE.Group>()
  for (let c = 0; c < carCount; c++) {
    const car = new THREE.Group()
    car.add(mesh(new THREE.BoxGeometry(0.22, 0.03, 0.11), black, 0, 0.05, 0))
    if (c === giftCar) {
      giftWagons.add(car)
      // open wagon heaped with presents (Kenney gifts when available)
      const wall = std(main, { roughness: 0.4 })
      car.add(mesh(new THREE.BoxGeometry(0.21, 0.012, 0.115), wall, 0, 0.072, 0))
      for (const z of [-0.055, 0.055]) car.add(mesh(new THREE.BoxGeometry(0.21, 0.055, 0.008), wall, 0, 0.1, z))
      for (const x of [-0.101, 0.101]) car.add(mesh(new THREE.BoxGeometry(0.008, 0.055, 0.11), wall, x, 0.1, 0))
      for (const z of [-0.06, 0.06]) car.add(mesh(new THREE.BoxGeometry(0.215, 0.008, 0.008), gold, 0, 0.128, z))
      const cols = ['#e8c35a', '#c8102e', '#f4f4f4', '#2a5bd7', '#3f8a55', '#c8102e']
      const heap: Array<[number, number, number, number]> = [
        [-0.06, 0.08, -0.025, 0.055], [0.0, 0.08, 0.022, 0.06], [0.06, 0.08, -0.02, 0.05],
        [-0.055, 0.08, 0.028, 0.045], [0.055, 0.08, 0.028, 0.048], [-0.015, 0.135, -0.005, 0.05], [0.04, 0.128, 0.0, 0.04],
      ]
      heap.forEach(([x, y, z, sz], k) => {
        const kenney = lib?.instance('gift', sz)
        if (kenney) tintGift(kenney, GIFT_TONES[k % GIFT_TONES.length]!)
        const b = kenney ?? new THREE.Group().add(mesh(new THREE.BoxGeometry(sz, sz, sz), std(cols[k % cols.length]!), 0, sz / 2, 0))
        b.position.set(x, y, z)
        b.rotation.y = rng() * Math.PI
        if (k >= 5) b.rotation.z = (rng() - 0.5) * 0.4 // top of the pile sits a little askew
        car.add(b)
      })
    } else if (!lib && c === 0) {
      // open wagon with presents
      car.add(mesh(new THREE.BoxGeometry(0.2, 0.07, 0.11), std(second, { roughness: 0.45 }), 0, 0.1, 0))
      const cols = ['#e8c35a', '#c8102e', '#f4f4f4', '#2a5bd7']
      for (let k = 0; k < 3; k++) {
        const s = 0.04 + rng() * 0.02
        const b = mesh(new THREE.BoxGeometry(s, s, s), std(cols[k % cols.length]!), -0.06 + k * 0.06, 0.15 + s / 2 - 0.01, (rng() - 0.5) * 0.04)
        b.rotation.y = rng()
        car.add(b)
      }
    } else {
      car.add(mesh(new THREE.BoxGeometry(0.2, 0.11, 0.11), std(second, { roughness: 0.45 }), 0, 0.12, 0))
      car.add(mesh(new THREE.BoxGeometry(0.22, 0.015, 0.13), black, 0, 0.183, 0))
      const win = new THREE.MeshStandardMaterial({ color: '#ffe3a1', emissive: '#ffbf5a', emissiveIntensity: 1.4 })
      for (const x of [-0.05, 0.05]) for (const z of [-0.0555, 0.0555]) car.add(mesh(new THREE.BoxGeometry(0.05, 0.04, 0.002), win, x, 0.13, z))
    }
    wheels(car, [-0.06, 0.06], wheelList)
    cars.push(car)
  }
  // Swap in GLB models when available (motion, smoke and track stay procedural).
  const swap = (car: THREE.Group, model: THREE.Group | null) => {
    if (!model) return
    for (const c of [...car.children]) {
      if (c === chimneyTop) continue
      car.remove(c)
      disposeObject(c)
    }
    car.add(model)
  }
  const engModel = lib?.instance('train-engine', 0.32, true) ?? null
  if (engModel) {
    const h = new THREE.Box3().setFromObject(engModel).max.y
    swap(engine, engModel)
    chimneyTop.position.set(0.08, h, 0)
    wheelList.length = 0
  }
  const carModels = cars.slice(1).map((car) => {
    if (giftWagons.has(car)) return null
    const m = lib?.instance('train-car', 0.24, true) ?? null
    swap(car, m)
    return m
  })
  // The variant picks the livery: Kenney's train is red, so recolor it for "steam-green".
  const disposers: Array<() => void> = []
  if (variant === 'steam-green') for (const m of [engModel, ...carModels]) if (m) disposers.push(recolorRedToGreen(m))
  cars.forEach((c) => root.add(c))

  // Smoke puffs
  const puffs: Array<{ m: THREE.Mesh; age: number }> = []
  const puffGeo = new THREE.SphereGeometry(0.03, 8, 6)
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(puffGeo, new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, roughness: 1 }))
    m.userData.noShadow = true
    root.add(m)
    puffs.push({ m, age: 99 })
  }
  let puffTimer = 0
  const tmp = new THREE.Vector3()
  let omega = 0.32 * speed
  let angle = 0
  const gaps = cars.map((_, i) => (i === 0 ? 0 : 0.29 + (i - 1) * 0.24)) // arc-length offsets behind the engine

  return {
    object: root,
    setSpeed: (s) => {
      speed = s
      omega = 0.32 * s
    },
    dispose: () => disposers.forEach((d) => d()),
    update: (_t, dt) => {
      angle += omega * dt
      const a0 = angle
      cars.forEach((car, i) => {
        const a = a0 - gaps[i]! / TRACK_R
        car.position.set(TRACK_R * Math.cos(a), 0, TRACK_R * Math.sin(a))
        car.rotation.y = -a - Math.PI / 2
      })
      for (const w of wheelList) w.rotation.y = -angle * (TRACK_R / 0.032)
      puffTimer -= dt
      if (puffTimer <= 0) {
        puffTimer = 0.28 / Math.max(0.5, speed)
        const p = puffs.reduce((o, q) => (q.age > o.age ? q : o))
        chimneyTop.getWorldPosition(tmp)
        root.worldToLocal(tmp)
        p.m.position.copy(tmp)
        p.age = 0
      }
      for (const p of puffs) {
        p.age += dt
        const life = 1.6
        const k = Math.min(1, p.age / life)
        p.m.position.y += dt * 0.12
        p.m.scale.setScalar(0.6 + k * 1.8)
        ;(p.m.material as THREE.MeshStandardMaterial).opacity = p.age < life ? 0.75 * (1 - k) : 0
      }
    },
  }
}

// ───────────────────────── Characters ─────────────────────────

export function buildSanta(): Built {
  const g = new THREE.Group()
  const red = std('#c3122b', { roughness: 0.65 })
  const white = std('#f6f3ee', { roughness: 0.95 })
  const skin = std('#f1c3a0')
  const black = std('#18181b', { roughness: 0.4 })
  for (const z of [-0.035, 0.035]) g.add(mesh(new THREE.BoxGeometry(0.06, 0.04, 0.05), black, 0.012, 0.02, z))
  g.add(mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.17, 16), red, 0, 0.12, 0))
  const belly = mesh(new THREE.SphereGeometry(0.1, 16, 12), red, 0.01, 0.18, 0)
  belly.scale.set(1, 0.95, 1)
  g.add(belly)
  const fur = mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 24), white, 0, 0.045, 0)
  fur.rotation.x = Math.PI / 2
  g.add(fur)
  const belt = mesh(new THREE.TorusGeometry(0.1, 0.014, 8, 24), black, 0, 0.16, 0)
  belt.rotation.x = Math.PI / 2
  g.add(belt)
  g.add(mesh(new THREE.BoxGeometry(0.012, 0.03, 0.04), GOLD(), 0.108, 0.16, 0))
  g.add(mesh(new THREE.SphereGeometry(0.062, 16, 12), skin, 0, 0.325, 0))
  const beard = mesh(new THREE.SphereGeometry(0.066, 14, 10), white, 0.03, 0.29, 0)
  beard.scale.set(0.8, 1.05, 1)
  g.add(beard)
  g.add(mesh(new THREE.SphereGeometry(0.014, 8, 6), std('#e79a86'), 0.062, 0.325, 0))
  for (const z of [-0.022, 0.022]) g.add(mesh(new THREE.SphereGeometry(0.008, 6, 6), black, 0.055, 0.345, z))
  const brim = mesh(new THREE.TorusGeometry(0.058, 0.016, 8, 24), white, 0, 0.37, 0)
  brim.rotation.x = Math.PI / 2
  g.add(brim)
  const hat = mesh(new THREE.ConeGeometry(0.058, 0.13, 14), red, -0.012, 0.44, 0)
  hat.rotation.z = 0.3
  g.add(hat)
  g.add(mesh(new THREE.SphereGeometry(0.02, 8, 6), white, -0.035, 0.5, 0))

  const armGeo = new THREE.CapsuleGeometry(0.022, 0.1, 4, 8)
  const armL = new THREE.Group()
  armL.position.set(0, 0.25, 0.1)
  const al = mesh(armGeo, red, 0, -0.06, 0)
  armL.add(al)
  armL.add(mesh(new THREE.SphereGeometry(0.024, 8, 6), white, 0, -0.12, 0))
  armL.rotation.x = -0.35
  const armR = new THREE.Group()
  armR.position.set(0, 0.25, -0.1)
  armR.add(mesh(armGeo, red, 0, -0.06, 0))
  armR.add(mesh(new THREE.SphereGeometry(0.024, 8, 6), white, 0, -0.12, 0))
  g.add(armL, armR)
  // Sack
  const sack = mesh(new THREE.SphereGeometry(0.085, 12, 10), std('#7a5230', { roughness: 0.95 }), -0.11, 0.1, -0.05)
  sack.scale.set(1, 1.15, 1)
  g.add(sack)

  return {
    object: g,
    update: (t) => {
      armR.rotation.x = Math.PI - 0.6 + Math.sin(t * 5) * 0.35
      g.position.y = Math.abs(Math.sin(t * 1.7)) * 0.008
    },
  }
}

export function buildReindeer(): Built {
  const g = new THREE.Group()
  const fur = std('#8b5a2e', { roughness: 0.85 })
  const light = std('#d9b48a', { roughness: 0.9 })
  const dark = std('#2a1a10', { roughness: 0.5 })
  const antlerMat = std('#cfae7a', { roughness: 0.7 })
  const body = mesh(new THREE.CapsuleGeometry(0.065, 0.16, 6, 12), fur, 0, 0.2, 0)
  body.rotation.z = Math.PI / 2
  g.add(body)
  const legGeo = new THREE.CylinderGeometry(0.017, 0.013, 0.16, 8)
  for (const x of [-0.08, 0.08]) for (const z of [-0.035, 0.035]) {
    g.add(mesh(legGeo, fur, x, 0.085, z))
    g.add(mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 8), dark, x, 0.01, z))
  }
  const neck = mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.13, 10), fur, 0.11, 0.28, 0)
  neck.rotation.z = -0.55
  g.add(neck)
  const collar = mesh(new THREE.TorusGeometry(0.042, 0.01, 6, 18), std('#b3122a'), 0.1, 0.255, 0)
  collar.rotation.set(Math.PI / 2, 0.55, 0)
  g.add(collar)
  g.add(mesh(new THREE.SphereGeometry(0.017, 10, 8), GOLD(), 0.135, 0.235, 0))

  const head = new THREE.Group()
  head.position.set(0.15, 0.34, 0)
  const skull = mesh(new THREE.SphereGeometry(0.048, 14, 10), fur, 0.02, 0, 0)
  skull.scale.set(1.35, 0.95, 0.95)
  head.add(skull)
  head.add(mesh(new THREE.SphereGeometry(0.03, 10, 8), light, 0.075, -0.012, 0))
  head.add(mesh(new THREE.SphereGeometry(0.014, 8, 6), dark, 0.1, -0.005, 0))
  for (const z of [-0.026, 0.026]) head.add(mesh(new THREE.SphereGeometry(0.007, 6, 6), dark, 0.05, 0.018, z))
  for (const s of [-1, 1]) {
    const ear = mesh(new THREE.ConeGeometry(0.014, 0.045, 6), fur, -0.01, 0.03, s * 0.045)
    ear.rotation.x = s * 1.1
    head.add(ear)
    const antler = new THREE.Group()
    antler.position.set(0, 0.04, s * 0.022)
    const main = mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.11, 6), antlerMat, 0, 0.05, 0)
    antler.add(main)
    for (const [y, len, rot] of [[0.04, 0.05, 0.9], [0.075, 0.04, -0.8], [0.09, 0.035, 0.7]] as const) {
      const tine = mesh(new THREE.CylinderGeometry(0.004, 0.006, len, 5), antlerMat, 0, y, 0)
      tine.rotation.z = rot
      tine.position.x = Math.sin(rot) * -len * 0.4
      antler.add(tine)
    }
    antler.rotation.set(s * 0.35, 0, -0.3)
    head.add(antler)
  }
  g.add(head)
  g.add(mesh(new THREE.SphereGeometry(0.022, 8, 6), std('#f4efe6'), -0.135, 0.23, 0))
  return {
    object: g,
    update: (t) => {
      head.rotation.z = Math.sin(t * 1.3) * 0.12 - 0.05
      head.rotation.y = Math.sin(t * 0.7) * 0.2
    },
  }
}

export function buildGifts(rng: Rng, at?: ReadonlyArray<readonly [number, number, number]>): Built {
  const g = new THREE.Group()
  const pairs: Array<[string, string]> = [
    ['#c8102e', '#e8c35a'], ['#1f6d3c', '#f5f1e6'], ['#f5f1e6', '#c8102e'], ['#2a4fb0', '#e8c35a'], ['#e8c35a', '#8f1424'],
  ]
  const spots: ReadonlyArray<readonly [number, number, number]> = at ?? [
    [-0.42, 0.8, 0.13], [0, 0.88, 0.12], [0.42, 0.8, 0.11], [0.6, 0.72, 0.09], [-0.6, 0.72, 0.075],
  ]
  spots.forEach(([x, z, s], i) => {
    const [box, ribbon] = pairs[(i + Math.floor(rng() * 5)) % pairs.length]!
    const gift = new THREE.Group()
    gift.add(mesh(new THREE.BoxGeometry(s, s * 0.85, s), std(box, { roughness: 0.45 }), 0, (s * 0.85) / 2, 0))
    const rm = std(ribbon, { metalness: 0.4, roughness: 0.3 })
    gift.add(mesh(new THREE.BoxGeometry(s * 1.02, s * 0.87, s * 0.18), rm, 0, (s * 0.85) / 2, 0))
    gift.add(mesh(new THREE.BoxGeometry(s * 0.18, s * 0.87, s * 1.02), rm, 0, (s * 0.85) / 2, 0))
    for (const sgn of [-1, 1]) {
      const bow = mesh(new THREE.TorusGeometry(s * 0.16, s * 0.05, 6, 12), rm, sgn * s * 0.13, s * 0.85 + s * 0.1, 0)
      bow.rotation.set(0, Math.PI / 2, sgn * 0.6)
      gift.add(bow)
    }
    gift.position.set(x, 0, z)
    gift.rotation.y = rng() * Math.PI
    g.add(gift)
  })
  return { object: g }
}

export function buildSnowman(): Built {
  const g = new THREE.Group()
  const snow = std('#fbfdff', { roughness: 0.9 })
  const coal = std('#151518', { roughness: 0.5 })
  g.add(mesh(new THREE.SphereGeometry(0.1, 16, 12), snow, 0, 0.09, 0))
  g.add(mesh(new THREE.SphereGeometry(0.075, 16, 12), snow, 0, 0.23, 0))
  g.add(mesh(new THREE.SphereGeometry(0.055, 16, 12), snow, 0, 0.34, 0))
  const nose = mesh(new THREE.ConeGeometry(0.012, 0.06, 8), std('#f07a1a'), 0, 0.34, 0.075)
  nose.rotation.x = Math.PI / 2
  g.add(nose)
  for (const x of [-0.02, 0.02]) g.add(mesh(new THREE.SphereGeometry(0.008, 6, 6), coal, x, 0.36, 0.048))
  for (const y of [0.2, 0.24, 0.28]) g.add(mesh(new THREE.SphereGeometry(0.009, 6, 6), coal, 0, y, 0.072))
  const scarf = mesh(new THREE.TorusGeometry(0.052, 0.014, 8, 20), std('#c8102e'), 0, 0.3, 0)
  scarf.rotation.x = Math.PI / 2
  g.add(scarf)
  g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.008, 16), coal, 0, 0.385, 0))
  g.add(mesh(new THREE.CylinderGeometry(0.038, 0.04, 0.06, 16), coal, 0, 0.42, 0))
  return { object: g }
}
