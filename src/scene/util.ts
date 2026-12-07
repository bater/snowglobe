import * as THREE from 'three'

/** Deterministic PRNG so a seed reproduces the same scene on every device. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export type Rng = () => number

export interface Built {
  object: THREE.Object3D
  update?: (t: number, dt: number) => void
  /** Called on each music note, to sync lights with the melody. */
  pulse?: () => void
  /** Live parameter change without a rebuild (train speed slider). */
  setSpeed?: (speed: number) => void
  /** Free resources that disposeObject can't reach (e.g. materials cloned onto shared GLB subtrees). */
  dispose?: () => void
}

/**
 * Default "handcrafted" material: non-metal surfaces get a soft fabric sheen so figures read
 * like felt / wool toys; metals stay crisp (ornaments, trims).
 */
export function std(color: THREE.ColorRepresentation, o: THREE.MeshPhysicalMaterialParameters = {}) {
  const metal = (o.metalness ?? 0) > 0.3 || o.emissive !== undefined || o.transparent
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.78,
    metalness: 0,
    ...(metal ? {} : { sheen: 0.8, sheenRoughness: 0.7, sheenColor: new THREE.Color('#fff6ea') }),
    ...o,
  })
}

export function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat)
  m.position.set(x, y, z)
  return m
}

/** Dispose GPU resources. Subtrees flagged userData.shared (cached GLB clones) are skipped. */
export function disposeObject(obj: THREE.Object3D) {
  if (obj.userData.shared) return
  const m = obj as THREE.Mesh
  m.geometry?.dispose()
  const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []
  for (const mat of mats) {
    for (const v of Object.values(mat)) if (v instanceof THREE.Texture) v.dispose()
    mat.dispose()
  }
  for (const c of obj.children) disposeObject(c)
}

export function gradientTexture(top: string, bottom: string, glow?: string): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 4
  c.height = 512
  const g = c.getContext('2d')!
  const grad = g.createLinearGradient(0, 0, 0, 512)
  grad.addColorStop(0, top)
  grad.addColorStop(0.62, bottom)
  grad.addColorStop(1, glow ?? bottom)
  g.fillStyle = grad
  g.fillRect(0, 0, 4, 512)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function snowflakeTexture(): THREE.CanvasTexture {
  return snowTexture('dot')
}

export type SnowTex = 'dot' | 'flakeA' | 'flakeB' | 'sparkle'

/** Hand-drawn particle sprites: a soft dot, two six-armed crystal flakes and a four-point sparkle. */
export function snowTexture(kind: SnowTex): THREE.CanvasTexture {
  const S = kind === 'dot' ? 64 : 128
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')!
  const m = S / 2
  if (kind === 'dot') {
    const grad = g.createRadialGradient(m, m, 0, m, m, m)
    grad.addColorStop(0, 'rgba(255,255,255,1)')
    grad.addColorStop(0.35, 'rgba(255,255,255,0.85)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, S, S)
  } else if (kind === 'sparkle') {
    const grad = g.createRadialGradient(m, m, 0, m, m, m * 0.6)
    grad.addColorStop(0, 'rgba(255,255,255,1)')
    grad.addColorStop(0.25, 'rgba(255,255,255,0.6)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, S, S)
    g.fillStyle = '#fff'
    for (const [len, w] of [[m * 0.95, 16], [m * 0.55, 11]] as const) {
      g.save()
      g.translate(m, m)
      if (len < m * 0.9) g.rotate(Math.PI / 4)
      for (let k = 0; k < 4; k++) {
        g.beginPath()
        g.moveTo(-w, 0)
        g.quadraticCurveTo(0, -w * 0.4, 0, -len)
        g.quadraticCurveTo(0, -w * 0.4, w, 0)
        g.fill()
        g.rotate(Math.PI / 2)
      }
      g.restore()
    }
  } else {
    // Six arms with little side branches; flakeA has round tips, flakeB V-branches and a hexagon heart.
    const L = m * 0.86
    g.strokeStyle = '#fff'
    g.fillStyle = '#fff'
    g.lineCap = 'round'
    g.lineJoin = 'round'
    g.lineWidth = S * 0.032
    g.shadowColor = 'rgba(255,255,255,0.8)'
    g.shadowBlur = S * 0.03
    g.translate(m, m)
    const branches = kind === 'flakeA' ? [[0.38, 0.2], [0.62, 0.17], [0.82, 0.11]] : [[0.3, 0.26], [0.58, 0.2]]
    for (let a = 0; a < 6; a++) {
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(0, -L)
      for (const [at, len] of branches) {
        const y = -L * at!
        const b = L * len!
        g.moveTo(0, y)
        g.lineTo(-b * 0.87, y - b * 0.5)
        g.moveTo(0, y)
        g.lineTo(b * 0.87, y - b * 0.5)
      }
      g.stroke()
      if (kind === 'flakeA') {
        g.beginPath()
        g.arc(0, -L, S * 0.035, 0, Math.PI * 2)
        g.fill()
      }
      g.rotate(Math.PI / 3)
    }
    if (kind === 'flakeB') {
      g.beginPath()
      for (let a = 0; a < 6; a++) g.lineTo(Math.sin((a * Math.PI) / 3) * L * 0.16, -Math.cos((a * Math.PI) / 3) * L * 0.16)
      g.closePath()
      g.stroke()
    }
    g.beginPath()
    g.arc(0, 0, S * 0.03, 0, Math.PI * 2)
    g.fill()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function woodTexture(rng: Rng): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = '#6b3f22'
  g.fillRect(0, 0, c.width, c.height)
  for (let i = 0; i < 90; i++) {
    const y = rng() * c.height
    g.strokeStyle = `rgba(${rng() < 0.5 ? '40,20,8' : '150,95,55'},${0.15 + rng() * 0.25})`
    g.lineWidth = 1 + rng() * 3
    g.beginPath()
    for (let x = 0; x <= c.width; x += 16) {
      const yy = y + Math.sin(x / (60 + rng() * 40) + i) * 3
      if (x === 0) g.moveTo(x, yy)
      else g.lineTo(x, yy)
    }
    g.stroke()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.anisotropy = 4
  return tex
}

export function textTexture(text: string, bg: string, fg: string, w = 1024, h = 150): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  g.strokeStyle = fg
  g.globalAlpha = 0.5
  g.lineWidth = 3
  g.strokeRect(10, 10, w - 20, h - 20)
  g.globalAlpha = 1
  g.fillStyle = fg
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  let size = 84
  const font = (s: number) => `italic 600 ${s}px "Iowan Old Style", Palatino, Georgia, "Noto Serif TC", "Hiragino Mincho ProN", serif`
  g.font = font(size)
  while (g.measureText(text).width > w - 80 && size > 24) g.font = font((size -= 4))
  g.fillText(text, w / 2, h / 2 + 4)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
