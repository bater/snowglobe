/**
 * v2 scene pieces: carousel, cottage, elves, shooting star.
 * Same conventions as builders.ts: y = 0 is the snow surface, cute felt/wood-toy look.
 */
import * as THREE from 'three'
import { buildReindeer, buildSanta, getLightBoost, GIFT_TONES, tintGift } from './builders'
import type { ModelLibrary } from './models'
import { mesh, mulberry32, std, type Built, type Rng } from './util'

const GOLD = () => std('#d9b25c', { metalness: 1, roughness: 0.3 })
const warmGlow = (c = '#ffd27a') => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.5 })

// ───────────────────────── Carousel ─────────────────────────

function pony(color: string): THREE.Group {
  const g = new THREE.Group()
  const body = std(color, { roughness: 0.6 })
  const accent = std('#e2a44e', { roughness: 0.5 })
  const torso = mesh(new THREE.CapsuleGeometry(0.028, 0.06, 4, 10), body)
  torso.rotation.z = Math.PI / 2
  g.add(torso)
  const neck = mesh(new THREE.CapsuleGeometry(0.016, 0.035, 4, 8), body, 0.04, 0.03, 0)
  neck.rotation.z = -0.6
  g.add(neck)
  const head = mesh(new THREE.CapsuleGeometry(0.017, 0.03, 4, 8), body, 0.065, 0.052, 0)
  head.rotation.z = Math.PI / 2 - 0.35
  g.add(head)
  for (const z of [-0.008, 0.008]) {
    const ear = mesh(new THREE.ConeGeometry(0.006, 0.016, 5), body, 0.05, 0.075, z)
    g.add(ear)
  }
  const mane = mesh(new THREE.CapsuleGeometry(0.008, 0.05, 3, 6), accent, 0.025, 0.05, 0)
  mane.rotation.z = -0.6
  g.add(mane)
  for (const [x, rz] of [[0.035, 0.5], [-0.035, -0.5]] as const)
    for (const z of [-0.014, 0.014]) {
      const leg = mesh(new THREE.CapsuleGeometry(0.007, 0.035, 3, 6), body, x, -0.035, z)
      leg.rotation.z = rz
      g.add(leg)
    }
  const tail = mesh(new THREE.CapsuleGeometry(0.007, 0.03, 3, 6), accent, -0.06, 0.005, 0)
  tail.rotation.z = 0.9
  g.add(tail)
  g.add(mesh(new THREE.BoxGeometry(0.035, 0.008, 0.04), std('#c8423b'), 0, 0.03, 0))
  return g
}

export function buildCarousel(rng: Rng): Built {
  const root = new THREE.Group()
  const spin = new THREE.Group()
  root.add(spin)
  const gold = GOLD()
  const cream = std('#f6ead6', { roughness: 0.6 })

  // Fixed base drum
  root.add(mesh(new THREE.CylinderGeometry(0.31, 0.33, 0.05, 32), std('#7a4a2c', { roughness: 0.5 }), 0, 0.025, 0))
  // Spinning deck + pole
  spin.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.025, 32), cream, 0, 0.062, 0))
  const rim = mesh(new THREE.TorusGeometry(0.3, 0.008, 6, 48), gold, 0, 0.075, 0)
  rim.rotation.x = Math.PI / 2
  spin.add(rim)
  spin.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 12), std('#c8423b', { roughness: 0.5 }), 0, 0.28, 0))

  // Striped canopy: alternate face colors around the cone.
  const canopyGeo = new THREE.ConeGeometry(0.36, 0.16, 16, 1, true).toNonIndexed()
  const pos = canopyGeo.attributes.position!
  const colors: number[] = []
  const red = new THREE.Color('#c8423b')
  const white = new THREE.Color('#fbf3e6')
  for (let i = 0; i < pos.count; i += 3) {
    const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3
    const cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3
    const seg = Math.floor(((Math.atan2(cz, cx) + Math.PI) / (Math.PI * 2)) * 16)
    const c = seg % 2 === 0 ? red : white
    for (let k = 0; k < 3; k++) colors.push(c.r, c.g, c.b)
  }
  canopyGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  canopyGeo.computeVertexNormals()
  const canopy = mesh(canopyGeo, std('#ffffff', { vertexColors: true, side: THREE.DoubleSide, flatShading: true, roughness: 0.55 }), 0, 0.57, 0)
  spin.add(canopy)
  spin.add(mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.035, 32, 1, true), std('#2f6b4a', { side: THREE.DoubleSide }), 0, 0.475, 0))
  // Scalloped valance + bulbs
  const bulbs: THREE.MeshStandardMaterial[] = []
  const scallop = new THREE.SphereGeometry(0.024, 8, 6)
  const bulbGeo = new THREE.SphereGeometry(0.009, 8, 6)
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2
    spin.add(mesh(scallop, i % 2 ? cream : gold, Math.cos(a) * 0.36, 0.452, Math.sin(a) * 0.36))
    const m = warmGlow(i % 2 ? '#ffe2a0' : '#ffb35c')
    bulbs.push(m)
    spin.add(mesh(bulbGeo, m, Math.cos(a + 0.2) * 0.365, 0.49, Math.sin(a + 0.2) * 0.365))
  }
  spin.add(mesh(new THREE.SphereGeometry(0.03, 12, 8), gold, 0, 0.665, 0))
  const flag = mesh(new THREE.ConeGeometry(0.02, 0.05, 3), std('#c8423b'), 0.018, 0.71, 0)
  flag.rotation.z = -Math.PI / 2
  spin.add(flag)
  spin.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.08, 6), gold, 0, 0.7, 0))

  // Ponies on golden poles, bobbing out of phase.
  const colorsPony = ['#fbf6ee', '#f6c9d2', '#cfe8dc', '#d9d0f0']
  const ponies: Array<{ g: THREE.Group; phase: number }> = []
  const poleGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.39, 6)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.3
    const x = Math.cos(a) * 0.21
    const z = Math.sin(a) * 0.21
    spin.add(mesh(poleGeo, gold, x, 0.27, z))
    const p = pony(colorsPony[i]!)
    p.position.set(x, 0.2, z)
    p.rotation.y = -a + Math.PI / 2 // face direction of travel
    p.scale.setScalar(1.25)
    spin.add(p)
    ponies.push({ g: p, phase: i * 1.6 + rng() })
  }

  let pulse = 0
  return {
    object: root,
    update: (t, dt) => {
      spin.rotation.y += dt * 0.55
      for (const p of ponies) p.g.position.y = 0.2 + Math.sin(t * 2.4 + p.phase) * 0.035
      pulse = Math.max(0, pulse - dt * 3)
      const boost = getLightBoost()
      for (let i = 0; i < bulbs.length; i++) bulbs[i]!.emissiveIntensity = (0.8 + 0.5 * Math.sin(t * 3 + i)) * boost + pulse * 2
    },
    pulse: () => (pulse = 1),
  }
}

// ───────────────────────── Cottage ─────────────────────────

export function buildCottage(rng: Rng): Built {
  const g = new THREE.Group()
  const wall = std('#b5523d', { roughness: 0.75 })
  const trim = std('#f4ead8', { roughness: 0.7 })
  const roofMat = std('#5b3a2a', { roughness: 0.8 })
  const snow = std('#ffffff', { roughness: 0.9 })
  const W = 0.34
  const D = 0.28
  const H = 0.22
  g.add(mesh(new THREE.BoxGeometry(W, H, D), wall, 0, H / 2, 0))
  // Pitched roof (triangular prism), snow layer on top.
  const tri = new THREE.Shape([new THREE.Vector2(-W / 2 - 0.04, 0), new THREE.Vector2(W / 2 + 0.04, 0), new THREE.Vector2(0, 0.16)])
  const roofGeo = new THREE.ExtrudeGeometry(tri, { depth: D + 0.06, bevelEnabled: false })
  roofGeo.translate(0, 0, -(D + 0.06) / 2)
  g.add(mesh(roofGeo, roofMat, 0, H, 0))
  const snowGeo = new THREE.ExtrudeGeometry(
    new THREE.Shape([new THREE.Vector2(-W / 2 - 0.05, 0.005), new THREE.Vector2(W / 2 + 0.05, 0.005), new THREE.Vector2(0, 0.185)]),
    { depth: D + 0.08, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 },
  )
  snowGeo.translate(0, 0, -(D + 0.08) / 2)
  const snowRoof = mesh(snowGeo, snow, 0, H + 0.012, 0)
  snowRoof.scale.set(1, 0.92, 1)
  g.add(snowRoof)
  // Icicles
  const ice = std('#e8f4ff', { roughness: 0.2, metalness: 0.1 })
  const icicle = new THREE.ConeGeometry(0.008, 0.035, 5)
  for (let i = 0; i < 9; i++) {
    const x = -W / 2 + 0.02 + (i / 8) * (W - 0.04)
    const c = mesh(icicle, ice, x, H - 0.015, D / 2 + 0.035)
    c.rotation.x = Math.PI
    c.scale.y = 0.7 + rng() * 0.6
    g.add(c)
  }
  // Chimney
  g.add(mesh(new THREE.BoxGeometry(0.05, 0.12, 0.05), std('#8e4636'), 0.09, H + 0.12, -0.04))
  g.add(mesh(new THREE.BoxGeometry(0.062, 0.02, 0.062), snow, 0.09, H + 0.185, -0.04))
  // Door + wreath
  g.add(mesh(new THREE.BoxGeometry(0.075, 0.12, 0.012), std('#3e5f45'), -0.07, 0.06, D / 2 + 0.003))
  g.add(mesh(new THREE.SphereGeometry(0.007, 6, 6), GOLD(), -0.045, 0.06, D / 2 + 0.012))
  const wreath = mesh(new THREE.TorusGeometry(0.02, 0.008, 6, 14), std('#2f6b3a'), -0.07, 0.095, D / 2 + 0.013)
  g.add(wreath)
  g.add(mesh(new THREE.SphereGeometry(0.007, 6, 6), std('#c8423b'), -0.07, 0.077, D / 2 + 0.016))
  // Glowing windows (brighter at night)
  const glass = warmGlow('#ffcf7a')
  for (const [x, z, ry] of [[0.07, D / 2 + 0.003, 0], [W / 2 + 0.003, 0.0, Math.PI / 2], [-W / 2 - 0.003, 0.0, Math.PI / 2]] as const) {
    const win = mesh(new THREE.BoxGeometry(0.07, 0.06, 0.006), glass, x, 0.12, z)
    win.rotation.y = ry
    g.add(win)
    const frameH = mesh(new THREE.BoxGeometry(0.078, 0.008, 0.01), trim, x, 0.12, z)
    frameH.rotation.y = ry
    g.add(frameH)
    const frameV = mesh(new THREE.BoxGeometry(0.008, 0.068, 0.01), trim, x, 0.12, z)
    frameV.rotation.y = ry
    g.add(frameV)
  }
  // Snow bank
  const bank = mesh(new THREE.SphereGeometry(1, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), snow, 0, -0.005, 0)
  bank.scale.set(W * 0.85, 0.04, D * 0.95)
  g.add(bank)

  // Chimney smoke
  const puffs: Array<{ m: THREE.Mesh; age: number }> = []
  const puffGeo = new THREE.SphereGeometry(0.018, 8, 6)
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(puffGeo, new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }))
    m.userData.noShadow = true
    g.add(m)
    puffs.push({ m, age: i * 0.5 })
  }
  return {
    object: g,
    update: (t, dt) => {
      glass.emissiveIntensity = (1 + 0.08 * Math.sin(t * 7) * Math.sin(t * 3.1)) * getLightBoost() // flickering hearth
      for (const p of puffs) {
        p.age += dt
        if (p.age > 3) p.age = 0
        const k = p.age / 3
        p.m.position.set(0.09 + Math.sin(p.age * 2) * 0.02, H + 0.2 + p.age * 0.06, -0.04)
        p.m.scale.setScalar(0.6 + k * 1.6)
        ;(p.m.material as THREE.MeshStandardMaterial).opacity = 0.6 * (1 - k)
      }
    },
  }
}

/** Make a GLB cottage's window material glow (if the model names one "window"). */
export function glowWindows(obj: THREE.Object3D): Pick<Built, 'update' | 'dispose'> {
  const clones = new Map<THREE.Material, THREE.MeshStandardMaterial>()
  obj.traverse((o) => {
    const mesh_ = o as THREE.Mesh
    const m = mesh_.material as THREE.MeshStandardMaterial | undefined
    if (!m || Array.isArray(m) || !/window|glass/i.test(m.name)) return
    let glow = clones.get(m)
    if (!glow) {
      glow = m.clone()
      glow.emissive = new THREE.Color('#ffc66a')
      clones.set(m, glow)
    }
    mesh_.material = glow
  })
  const mats = [...clones.values()]
  return {
    update: (t) => {
      const k = (1 + 0.08 * Math.sin(t * 7)) * getLightBoost()
      for (const m of mats) m.emissiveIntensity = k
    },
    // The GLB subtree is shared (skipped by disposeObject), so these clones are ours to free.
    dispose: () => mats.forEach((m) => m.dispose()),
  }
}

// ───────────────────────── Christmas village (large globe) ─────────────────────────

const BULB_COLORS = ['#ff5a4f', '#ffd25a', '#59c97a', '#6aa8ff', '#fff1c9']

/**
 * Three cottages dressed for Christmas: a ring of twinkling string lights under each roof, a door
 * wreath, a little lit tree, lanterns and candy canes. Positions are in content coordinates
 * (y = 0 snow), clustered in the back-right so the front stays free for the characters.
 */
export function buildVillage(rng: Rng, lib?: ModelLibrary): Built {
  const g = new THREE.Group()
  const updates: Array<NonNullable<Built['update']>> = []
  const pulses: Array<() => void> = []
  const disposers: Array<() => void> = []
  const bulbGeo = new THREE.SphereGeometry(0.011, 8, 6)
  const bulbMats = BULB_COLORS.map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.6 }))
  const pine = std('#2f6b3a', { roughness: 0.8 })
  const berry = std('#c8423b', { roughness: 0.5 })
  // Each house faces a point in front of the globe so the decorated fronts are toward the viewer.
  const houses: Array<{ x: number; z: number; h: number }> = [
    // On an inner arc (r ≈ 0.75-0.8): clear of the train track (inner rail ≈ 1.07), the centerpiece
    // (≤ 0.5) and the character spots, which give up the back-right corner to the village.
    { x: 0.6, z: -0.47, h: 0.3 },
    { x: 0.79, z: -0.12, h: 0.25 },
    { x: 0.3, z: -0.71, h: 0.26 },
  ]
  for (const [i, hs] of houses.entries()) {
    const holder = new THREE.Group() // posed after the house is measured in its own (unrotated) frame
    const model = lib?.instance('cottage', hs.h)
    let house: THREE.Object3D
    if (model) {
      const glow = glowWindows(model)
      updates.push(glow.update!)
      disposers.push(glow.dispose!)
      house = model
    } else {
      const b = buildCottage(mulberry32(Math.floor(rng() * 2 ** 31)))
      b.object.rotation.y = Math.PI / 2 // procedural cottage faces +z; turn it to +x like the GLB
      b.object.scale.setScalar(hs.h / 0.36)
      if (b.update) updates.push(b.update)
      house = b.object
    }
    holder.add(house)
    holder.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(house)
    holder.position.set(hs.x, 0, hs.z)
    holder.rotation.y = Math.atan2(-(1.4 - hs.z), -hs.x) + (rng() - 0.5) * 0.3
    g.add(holder)
    const H = box.max.y
    // String lights: a sagging ring around the house just under the eaves.
    const eave = H * 0.56
    const pad = 0.012
    const corners: Array<[number, number]> = [
      [box.max.x + pad, box.min.z - pad], [box.max.x + pad, box.max.z + pad],
      [box.min.x - pad, box.max.z + pad], [box.min.x - pad, box.min.z - pad],
    ]
    const bulbs: THREE.Mesh[] = []
    for (let e = 0; e < 4; e++) {
      const [x0, z0] = corners[e]!
      const [x1, z1] = corners[(e + 1) % 4]!
      const len = Math.hypot(x1 - x0, z1 - z0)
      const n = Math.max(4, Math.round(len / 0.032))
      for (let k = 0; k < n; k++) {
        const f = (k + 0.5) / n
        const sag = Math.sin(f * Math.PI) * 0.018
        const b = mesh(bulbGeo, bulbMats[(k + e * 2 + i) % bulbMats.length]!, x0 + (x1 - x0) * f, eave - sag, z0 + (z1 - z0) * f)
        b.userData.noShadow = true
        holder.add(b)
        bulbs.push(b)
      }
    }
    // Wreath on the front, above the door line.
    const wreath = mesh(new THREE.TorusGeometry(0.026, 0.01, 8, 16), pine, box.max.x + 0.012, H * 0.42, (box.min.z + box.max.z) / 2)
    wreath.rotation.y = Math.PI / 2
    holder.add(wreath)
    holder.add(mesh(new THREE.SphereGeometry(0.008, 6, 6), berry, box.max.x + 0.02, H * 0.42 - 0.024, (box.min.z + box.max.z) / 2))
    // Lanterns and candy canes by the front door.
    const side = i % 2 === 0 ? 1 : -1
    const lantern = lib?.instance('lantern', 0.09)
    if (lantern) {
      lantern.position.set(box.max.x + 0.05, 0, -side * (box.max.z * 0.6))
      holder.add(lantern)
    }
    const cane = lib?.instance('candy-cane', 0.1)
    if (cane) {
      cane.position.set(box.max.x + 0.06, 0, side * (box.max.z * 0.35))
      cane.rotation.y = rng() * Math.PI
      holder.add(cane)
    }
    // Twinkle: each bulb fades on its own little rhythm.
    const phases = bulbs.map(() => rng() * Math.PI * 2)
    let pulse = 0
    pulses.push(() => (pulse = 1))
    updates.push((t, dt) => {
      pulse = Math.max(0, pulse - dt * 2.5)
      const boost = getLightBoost()
      for (let k = 0; k < bulbs.length; k++) {
        const m = bulbs[k]!
        m.scale.setScalar(0.85 + 0.25 * (0.5 + 0.5 * Math.sin(t * 2.2 + phases[k]!)) + pulse * 0.2)
      }
      for (const m of bulbMats) m.emissiveIntensity = 1.6 * boost + pulse * 1.2
    })
  }
  return {
    object: g,
    update: (t, dt) => updates.forEach((u) => u(t, dt)),
    pulse: () => pulses.forEach((p) => p()),
    dispose: () => disposers.forEach((d) => d()),
  }
}

// ───────────────────────── Elves ─────────────────────────

function elf(tunic: string, hat: string, carrying: boolean): { g: THREE.Group; arm: THREE.Group } {
  const g = new THREE.Group()
  const skin = std('#f3c9a6')
  const tunicMat = std(tunic, { roughness: 0.75 })
  const hatMat = std(hat, { roughness: 0.75 })
  const stripe = std('#fbf3e6')
  for (const z of [-0.018, 0.018]) {
    g.add(mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.05, 8), z < 0 ? stripe : std('#c8423b'), 0, 0.03, z))
    const shoe = mesh(new THREE.CapsuleGeometry(0.011, 0.02, 3, 6), std('#4a2f22'), 0.01, 0.008, z)
    shoe.rotation.z = Math.PI / 2
    g.add(shoe)
  }
  g.add(mesh(new THREE.ConeGeometry(0.05, 0.085, 10), tunicMat, 0, 0.095, 0))
  const belt = mesh(new THREE.TorusGeometry(0.033, 0.006, 6, 16), std('#2a1a12'), 0, 0.085, 0)
  belt.rotation.x = Math.PI / 2
  g.add(belt)
  g.add(mesh(new THREE.BoxGeometry(0.006, 0.012, 0.014), GOLD(), 0.034, 0.085, 0))
  const collar = mesh(new THREE.TorusGeometry(0.024, 0.009, 6, 10), hatMat, 0, 0.135, 0)
  collar.rotation.x = Math.PI / 2
  g.add(collar)
  g.add(mesh(new THREE.SphereGeometry(0.036, 14, 10), skin, 0, 0.17, 0))
  for (const z of [-1, 1]) {
    const ear = mesh(new THREE.ConeGeometry(0.009, 0.03, 6), skin, -0.004, 0.175, z * 0.038)
    ear.rotation.x = z * 1.2
    g.add(ear)
    g.add(mesh(new THREE.SphereGeometry(0.005, 6, 6), std('#2a1a12'), 0.031, 0.177, z * 0.012))
    g.add(mesh(new THREE.SphereGeometry(0.007, 6, 6), std('#f0a3a0'), 0.03, 0.163, z * 0.022))
  }
  const hatG = new THREE.Group()
  hatG.position.set(0, 0.195, 0)
  hatG.add(mesh(new THREE.TorusGeometry(0.033, 0.008, 6, 16), stripe, 0, 0, 0).rotateX(Math.PI / 2))
  const cone = mesh(new THREE.ConeGeometry(0.034, 0.09, 10), hatMat, -0.012, 0.04, 0)
  cone.rotation.z = 0.45
  hatG.add(cone)
  hatG.add(mesh(new THREE.SphereGeometry(0.01, 8, 6), GOLD(), -0.045, 0.072, 0))
  g.add(hatG)
  const arm = new THREE.Group()
  arm.position.set(0, 0.125, 0.04)
  arm.add(mesh(new THREE.CapsuleGeometry(0.009, 0.035, 3, 6), tunicMat, 0, -0.02, 0))
  g.add(arm)
  const arm2 = arm.clone()
  arm2.position.z = -0.04
  g.add(arm2)
  if (carrying) {
    arm.rotation.z = arm2.rotation.z = 1.2
    const box = new THREE.Group()
    box.add(mesh(new THREE.BoxGeometry(0.045, 0.04, 0.05), std('#c8423b'), 0, 0, 0))
    box.add(mesh(new THREE.BoxGeometry(0.047, 0.042, 0.01), std('#e8c35a'), 0, 0, 0))
    box.position.set(0.05, 0.105, 0)
    g.add(box)
  }
  return { g, arm }
}

export function buildElves(): Built {
  const root = new THREE.Group()
  const a = elf('#3f8a55', '#c8423b', true)
  const b = elf('#c8423b', '#3f8a55', false)
  a.g.position.set(-0.06, 0, 0.03)
  a.g.rotation.y = 0.3
  b.g.position.set(0.08, 0, -0.04)
  b.g.rotation.y = -0.5
  root.add(a.g, b.g)
  root.scale.setScalar(1.3)
  return {
    object: root,
    update: (t) => {
      a.g.position.y = Math.abs(Math.sin(t * 3.2)) * 0.02
      b.g.position.y = Math.abs(Math.sin(t * 3.2 + 1.4)) * 0.02
      b.arm.rotation.z = Math.PI - 0.4 + Math.sin(t * 6) * 0.4 // wave
    },
  }
}

// ───────────────────────── Shooting star ─────────────────────────

const TRAIL = 48

function starSprite(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255,255,240,1)')
  grad.addColorStop(0.25, 'rgba(255,225,150,0.9)')
  grad.addColorStop(1, 'rgba(255,200,100,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/**
 * A golden shooting star that arcs across the globe's sky every few seconds,
 * leaving a sparkling trail. Coordinates are content-local (y = 0 is the snow).
 */
export function buildShootingStar(rng: Rng): Built {
  const root = new THREE.Group()
  const sprite = starSprite()
  const trailPos = new Float32Array(TRAIL * 3)
  const trailCol = new Float32Array(TRAIL * 3)
  const trailGeo = new THREE.BufferGeometry()
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3))
  trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol, 3))
  const trail = new THREE.Points(
    trailGeo,
    new THREE.PointsMaterial({ size: 0.12, map: sprite, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
  )
  trail.frustumCulled = false
  trail.userData.noShadow = true
  const headGeo = new THREE.BufferGeometry()
  const headPos = new Float32Array(3)
  headGeo.setAttribute('position', new THREE.BufferAttribute(headPos, 3))
  const headMat = new THREE.PointsMaterial({ size: 0.34, map: sprite, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#fff3c4' })
  const head = new THREE.Points(headGeo, headMat)
  head.frustumCulled = false
  root.add(trail, head)

  const from = new THREE.Vector3()
  const ctrl = new THREE.Vector3()
  const to = new THREE.Vector3()
  const p = new THREE.Vector3(0, -99, 0)
  const history: THREE.Vector3[] = Array.from({ length: TRAIL }, () => new THREE.Vector3(0, -99, 0))
  let acc = 0
  let wait = 1 + rng() * 2
  let flight = -1
  const DURATION = 1.7
  const gold = new THREE.Color('#ffd98a')

  const launch = () => {
    const dir = rng() < 0.5 ? 1 : -1
    from.set(-1.05 * dir, 2.15 + rng() * 0.35, -0.3 + rng() * 0.6)
    to.set(1.0 * dir, 1.55 + rng() * 0.3, -0.2 + rng() * 0.5)
    ctrl.set(0, 2.55 + rng() * 0.2, (from.z + to.z) / 2)
    flight = 0
  }

  return {
    object: root,
    update: (_t, dt) => {
      if (flight < 0) {
        wait -= dt
        if (wait <= 0) launch()
      } else {
        flight += dt / DURATION
        const k = Math.min(1, flight)
        const e = k * k * (3 - 2 * k)
        // quadratic Bézier arc
        p.copy(from).multiplyScalar((1 - e) ** 2).addScaledVector(ctrl, 2 * (1 - e) * e).addScaledVector(to, e * e)
        if (flight >= 1) {
          flight = -1
          wait = 3 + rng() * 4
          p.set(0, -99, 0)
        }
      }
      // Sample the trail at a fixed 60 Hz so its length doesn't depend on the display's frame rate.
      acc += dt
      while (acc >= 1 / 60) {
        acc -= 1 / 60
        const last = history.pop()!
        last.copy(p) // when idle p is parked below the floor, so the tail drains away
        history.unshift(last)
      }
      head.visible = flight >= 0
      headPos[0] = p.x
      headPos[1] = p.y
      headPos[2] = p.z
      headGeo.attributes.position!.needsUpdate = true
      for (let i = 0; i < TRAIL; i++) {
        const h = history[i]!
        const j = i * 0.0016 // sparkle: jitter the tail a little
        trailPos[i * 3] = h.x + (rng() - 0.5) * j
        trailPos[i * 3 + 1] = h.y + (rng() - 0.5) * j - i * 0.0006
        trailPos[i * 3 + 2] = h.z + (rng() - 0.5) * j
        // parked samples get zero colour (additive → invisible), so nothing shows below the globe
        const f = h.y < -50 ? 0 : (1 - i / TRAIL) ** 1.6
        trailCol[i * 3] = gold.r * f
        trailCol[i * 3 + 1] = gold.g * f
        trailCol[i * 3 + 2] = gold.b * f
      }
      trailGeo.attributes.position!.needsUpdate = true
      trailGeo.attributes.color!.needsUpdate = true
    },
  }
}

// ───────────────────────── Santa's flying sleigh (alternative to the train) ─────────────────────────

function proceduralSled(): THREE.Group {
  const g = new THREE.Group()
  const red = std('#b3122a', { roughness: 0.4 })
  const gold = GOLD()
  const side = new THREE.Shape()
  side.moveTo(-0.11, 0.03)
  side.lineTo(0.06, 0.03)
  side.quadraticCurveTo(0.1, 0.03, 0.1, 0.07)
  side.lineTo(0.08, 0.08)
  side.lineTo(-0.06, 0.08)
  side.quadraticCurveTo(-0.11, 0.14, -0.13, 0.12)
  side.lineTo(-0.11, 0.03)
  const body = new THREE.ExtrudeGeometry(side, { depth: 0.1, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 })
  body.translate(0, 0, -0.05)
  g.add(mesh(body, red))
  for (const z of [-0.055, 0.055]) {
    const runner = mesh(new THREE.TorusGeometry(0.11, 0.006, 6, 24, Math.PI * 0.55), gold, 0.0, 0.11, z)
    runner.rotation.z = Math.PI * 1.22
    g.add(runner)
  }
  return g
}

export function buildSleighRide(speed: number, rng: Rng, lib?: ModelLibrary, withSanta = true): Built {
  const root = new THREE.Group()
  const ride = new THREE.Group() // forward = +x
  ride.scale.setScalar(1.6) // readable at globe scale; still clears the glass (max r ≈ 1.3)
  root.add(ride)

  const sled = lib?.instance('sleigh', 0.26, true) ?? proceduralSled()
  ride.add(sled)
  const sledTop = new THREE.Box3().setFromObject(sled).max.y
  // Santa rides only if the user also picked Santa — otherwise it's an empty sleigh.
  const santa = withSanta ? buildSanta() : null
  if (santa) {
    santa.object.scale.setScalar(0.5)
    santa.object.position.set(-0.03, sledTop * 0.45, 0)
    ride.add(santa.object)
  }

  // Two pairs of reindeer, harnessed ahead of the sled.
  const deer: Array<{ o: THREE.Object3D; phase: number }> = []
  const slots: Array<[number, number]> = [[0.24, -0.045], [0.24, 0.045], [0.38, -0.045], [0.38, 0.045]]
  slots.forEach(([x, z], i) => {
    const o = lib?.instance('reindeer', 0.15) ?? (() => {
      const r = buildReindeer().object
      r.scale.setScalar(0.38)
      return r
    })()
    o.position.set(x, 0.02, z)
    ride.add(o)
    deer.push({ o, phase: i * 0.9 + rng() })
  })
  // Gold reins from the sled front to each reindeer.
  const reinPts: number[] = []
  for (const [x, z] of slots) reinPts.push(0.09, 0.08, 0, x - 0.02, 0.1, z)
  const reinGeo = new THREE.BufferGeometry()
  reinGeo.setAttribute('position', new THREE.Float32BufferAttribute(reinPts, 3))
  ride.add(new THREE.LineSegments(reinGeo, new THREE.LineBasicMaterial({ color: '#e8c35a' })))

  // Sparkle trail (content-local), sampled at a fixed rate.
  const N = 60
  const hist: THREE.Vector3[] = Array.from({ length: N }, () => new THREE.Vector3(0, -99, 0))
  const pos = new Float32Array(N * 3)
  const col = new Float32Array(N * 3)
  const tg = new THREE.BufferGeometry()
  tg.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  tg.setAttribute('color', new THREE.BufferAttribute(col, 3))
  const trail = new THREE.Points(
    tg,
    new THREE.PointsMaterial({ size: 0.06, map: starSprite(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
  )
  trail.frustumCulled = false
  root.add(trail)
  const tail = new THREE.Object3D()
  tail.position.set(-0.13, 0.05, 0)
  ride.add(tail)
  const tmp = new THREE.Vector3()
  const gold = new THREE.Color('#ffe09a')

  // Pool of presents that drop from the sleigh.
  const giftColors: Array<[string, string]> = [['#c8102e', '#e8c35a'], ['#1f6d3c', '#f5f1e6'], ['#2a4fb0', '#e8c35a'], ['#e8c35a', '#8f1424']]
  const gifts = Array.from({ length: 6 }, (_, i) => {
    let o: THREE.Object3D | null = lib?.instance('gift', 0.11) ?? null
    if (o) tintGift(o, GIFT_TONES[i % GIFT_TONES.length]!)
    if (!o) {
      const [box, rib] = giftColors[i % giftColors.length]!
      const b = new THREE.Group()
      b.add(mesh(new THREE.BoxGeometry(0.06, 0.05, 0.06), std(box), 0, 0.025, 0))
      b.add(mesh(new THREE.BoxGeometry(0.062, 0.052, 0.012), std(rib, { metalness: 0.4, roughness: 0.3 }), 0, 0.025, 0))
      b.add(mesh(new THREE.BoxGeometry(0.012, 0.052, 0.062), std(rib, { metalness: 0.4, roughness: 0.3 }), 0, 0.025, 0))
      b.scale.setScalar(1.6)
      o = b
    }
    o.visible = false
    root.add(o)
    return { o, state: 'idle' as 'idle' | 'fall' | 'rest', vel: new THREE.Vector3(), spin: new THREE.Vector3(), age: 0 }
  })
  let dropTimer = 1.5 + rng() * 2

  const R = 1.12
  let omega = 0.32 * speed
  let angle = 0
  let acc = 0
  return {
    object: root,
    setSpeed: (s) => (omega = 0.32 * s),
    update: (t, dt) => {
      angle += omega * dt
      const y = 0.55 + Math.sin(angle * 2) * 0.12 + Math.sin(t * 1.3) * 0.03
      ride.position.set(R * Math.cos(angle), y, R * Math.sin(angle))
      ride.rotation.set(0, -angle - Math.PI / 2, 0)
      ride.rotateZ(Math.cos(angle * 2) * 0.12) // nose follows the climb/dip
      for (const d of deer) {
        d.o.position.y = 0.02 + Math.abs(Math.sin(t * 6 + d.phase)) * 0.02 // gallop
        d.o.rotation.z = Math.sin(t * 6 + d.phase) * 0.12
      }
      santa?.update?.(t, dt)
      // ── Falling presents: every few seconds one tumbles out of the sleigh, bounces, rests, then melts away.
      dropTimer -= dt
      if (dropTimer <= 0) {
        dropTimer = 2.2 + rng() * 3.2
        const g = gifts.find((x) => x.state === 'idle')
        if (g) {
          tail.getWorldPosition(tmp)
          root.worldToLocal(g.o.position.copy(tmp))
          const outward = Math.atan2(g.o.position.z, g.o.position.x)
          g.vel.set(Math.cos(outward) * 0.12 + (rng() - 0.5) * 0.1, 0.25, Math.sin(outward) * 0.12 + (rng() - 0.5) * 0.1)
          g.spin.set((rng() - 0.5) * 8, (rng() - 0.5) * 8, (rng() - 0.5) * 8)
          g.o.scale.setScalar(1)
          g.o.visible = true
          g.state = 'fall'
          g.age = 0
        }
      }
      for (const g of gifts) {
        if (g.state === 'idle') continue
        g.age += dt
        if (g.state === 'fall') {
          g.vel.y -= 2.4 * dt
          g.o.position.addScaledVector(g.vel, dt)
          g.o.rotation.x += g.spin.x * dt
          g.o.rotation.y += g.spin.y * dt
          g.o.rotation.z += g.spin.z * dt
          // keep inside the snow disc (r ≤ 1.4)
          const r = Math.hypot(g.o.position.x, g.o.position.z)
          if (r > 1.4) g.o.position.multiplyScalar(1.4 / r)
          if (g.o.position.y <= 0) {
            g.o.position.y = 0
            if (g.vel.y < -0.35) {
              g.vel.y *= -0.35 // little bounce
              g.vel.x *= 0.5
              g.vel.z *= 0.5
              g.spin.multiplyScalar(0.4)
            } else {
              g.state = 'rest'
              g.age = 0
              g.o.rotation.set(0, g.o.rotation.y, 0) // settle upright
            }
          }
        } else if (g.state === 'rest') {
          if (g.age > 4) {
            const k = Math.max(0, 1 - (g.age - 4) / 0.8)
            g.o.scale.setScalar(k)
            if (k === 0) {
              g.state = 'idle'
              g.o.visible = false
            }
          }
        }
      }
      acc += dt
      while (acc >= 1 / 60) {
        acc -= 1 / 60
        const last = hist.pop()!
        tail.getWorldPosition(tmp)
        root.worldToLocal(last.copy(tmp))
        hist.unshift(last)
      }
      for (let i = 0; i < N; i++) {
        const h = hist[i]!
        const j = 0.004 + i * 0.0012
        pos[i * 3] = h.x + (rng() - 0.5) * j
        pos[i * 3 + 1] = h.y + (rng() - 0.5) * j - i * 0.001
        pos[i * 3 + 2] = h.z + (rng() - 0.5) * j
        const f = h.y < -50 ? 0 : (1 - i / N) ** 1.4 * (0.6 + 0.4 * Math.sin(t * 20 + i))
        col[i * 3] = gold.r * f
        col[i * 3 + 1] = gold.g * f
        col[i * 3 + 2] = gold.b * f
      }
      tg.attributes.position!.needsUpdate = true
      tg.attributes.color!.needsUpdate = true
    },
  }
}

// ───────────────────────── Penguin ─────────────────────────

/** A chubby little penguin in a Santa hat that hops (with squash & stretch) and waves. */
export function buildPenguin(): Built {
  const root = new THREE.Group()
  const bodyG = new THREE.Group() // squash/stretch pivot at the feet
  root.add(bodyG)
  const black = std('#2b2f3a', { roughness: 0.7 })
  const white = std('#fbf8f2', { roughness: 0.8 })
  const orange = std('#f29b38', { roughness: 0.6 })
  const red = std('#c8423b', { roughness: 0.75 })

  const body = mesh(new THREE.SphereGeometry(0.075, 20, 16), black, 0, 0.085, 0)
  body.scale.set(0.95, 1.15, 0.9)
  bodyG.add(body)
  // White tummy pushed forward so it clearly shows on the front (front of body is at x ≈ 0.071).
  const belly = mesh(new THREE.SphereGeometry(0.062, 18, 14), white, 0.034, 0.08, 0)
  belly.scale.set(0.78, 1.08, 0.95)
  bodyG.add(belly)
  const head = mesh(new THREE.SphereGeometry(0.052, 18, 14), black, 0.005, 0.185, 0)
  bodyG.add(head)
  const face = mesh(new THREE.SphereGeometry(0.04, 16, 12), white, 0.02, 0.18, 0)
  face.scale.set(0.8, 0.9, 1.05)
  bodyG.add(face)
  for (const z of [-0.017, 0.017]) {
    bodyG.add(mesh(new THREE.SphereGeometry(0.0085, 8, 6), std('#1a1a20', { roughness: 0.3 }), 0.05, 0.19, z))
    bodyG.add(mesh(new THREE.SphereGeometry(0.003, 6, 4), std('#ffffff'), 0.057, 0.193, z + 0.002))
    bodyG.add(mesh(new THREE.SphereGeometry(0.008, 8, 6), std('#f4a6a6'), 0.045, 0.172, z * 1.7)) // rosy cheeks
  }
  const beak = mesh(new THREE.ConeGeometry(0.011, 0.028, 8), orange, 0.062, 0.176, 0)
  beak.rotation.z = -Math.PI / 2
  bodyG.add(beak)
  // Scarf
  const scarf = mesh(new THREE.TorusGeometry(0.045, 0.011, 8, 20), red, 0, 0.145, 0)
  scarf.rotation.x = Math.PI / 2
  bodyG.add(scarf)
  const tailEnd = mesh(new THREE.BoxGeometry(0.018, 0.045, 0.012), red, -0.02, 0.12, 0.045)
  tailEnd.rotation.x = 0.3
  bodyG.add(tailEnd)
  // Santa hat
  const hat = new THREE.Group()
  hat.position.set(-0.004, 0.225, 0)
  hat.rotation.z = 0.25
  hat.add(mesh(new THREE.TorusGeometry(0.04, 0.01, 8, 18), white).rotateX(Math.PI / 2))
  hat.add(mesh(new THREE.ConeGeometry(0.04, 0.07, 14), red, -0.006, 0.034, 0))
  hat.add(mesh(new THREE.SphereGeometry(0.011, 8, 6), white, -0.014, 0.07, 0))
  bodyG.add(hat)
  // Feet
  for (const z of [-0.026, 0.026]) {
    const foot = mesh(new THREE.SphereGeometry(0.02, 10, 6), orange, 0.03, 0.006, z)
    foot.scale.set(1.4, 0.35, 0.9)
    bodyG.add(foot) // feet hop with the body
  }
  // Flippers: a teardrop paddle (wide at the shoulder, tapering to a rounded tip), flat against the body,
  // swept slightly back. Pivot at the shoulder; rotation.x swings it out sideways (sign depends on side).
  const flipperGeo = new THREE.SphereGeometry(1, 14, 10)
  const pos = flipperGeo.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) // -1 (tip) .. 1 (shoulder)
    const taper = 0.45 + 0.55 * ((y + 1) / 2)
    pos.setX(i, pos.getX(i) * taper)
  }
  flipperGeo.computeVertexNormals()
  const mkFlipper = (side: 1 | -1) => {
    const pivot = new THREE.Group()
    pivot.position.set(-0.006, 0.145, side * 0.062)
    const f = mesh(flipperGeo, black, 0, -0.048, 0)
    f.scale.set(0.026, 0.052, 0.009)
    f.rotation.z = 0.18 // tip trails backwards a little
    pivot.add(f)
    bodyG.add(pivot)
    return pivot
  }
  const left = mkFlipper(-1)
  const right = mkFlipper(1)
  // +z side opens outward with negative rotation.x, -z side with positive.
  const OUT = 0.22
  left.rotation.x = OUT
  right.rotation.x = -OUT

  root.scale.setScalar(1.25)
  return {
    object: root,
    update: (t) => {
      // hop: 0.9 s cycle — airborne arc, then a squashy landing
      const cycle = (t * 1.1) % 1
      const air = Math.sin(Math.min(1, cycle / 0.6) * Math.PI) // 0..1..0 over the first 60%
      bodyG.position.y = air * 0.05
      const land = cycle > 0.6 ? Math.sin(((cycle - 0.6) / 0.4) * Math.PI) : 0
      const squash = 1 - land * 0.16 + air * 0.06
      bodyG.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash))
      // Right flipper raised out to the side and waving; left one flaps out a little on each hop.
      right.rotation.x = -1.35 - Math.sin(t * 8) * 0.35
      right.rotation.z = 0.25 + Math.sin(t * 8 + 0.6) * 0.12
      left.rotation.x = OUT + air * 0.45
    },
  }
}
