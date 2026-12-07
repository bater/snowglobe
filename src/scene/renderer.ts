/**
 * Three.js renderer: rebuilds a scene from a SceneConfig. Three.js objects are never
 * application state — everything here can be thrown away and recreated from JSON.
 */
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { findAccessory, type SceneConfig } from '../schema/scene'
import {
  buildPlaque,
  buildBase,
  decorateGlbTree, buildGifts, buildGlass, buildGround, buildReindeer, buildSanta, buildSnowman, buildTrain, buildTree,
  GROUND_Y, setLightBoost, addBaubles, GIFT_TONES, tintGift,
} from './builders'
import { buildCarousel, buildCottage, buildElves, buildVillage, buildPenguin, buildShootingStar, buildSleighRide, glowWindows } from './builders-v2'
import { ModelLibrary } from './models'
import { SnowSystem } from './snow'
import { disposeObject, gradientTexture, mulberry32, type Built } from './util'

export type Quality = 'high' | 'performance'
export interface RendererOptions {
  quality: Quality
  /** Freeze time for deterministic screenshots (visual regression). */
  fixedTime?: number
  autoRotate?: boolean
}

/**
 * Presents per globe: 3 / 5 / 7, as [x, z, size]. Small huddles front-center between its two front
 * spots; medium adds a pair out front-left/right; large another pair at the sides. All stay inside
 * the train's inner rail (≈ 1.07).
 */
const GIFTS_MEDIUM = [[-0.42, 0.8, 0.13], [0, 0.88, 0.15], [0.42, 0.8, 0.12], [-0.64, 0.72, 0.085], [0.64, 0.72, 0.095]] as const
const GIFT_SPOTS: Record<'small' | 'medium' | 'large', ReadonlyArray<readonly [number, number, number]>> = {
  small: [[-0.22, 0.78, 0.12], [0.2, 0.8, 0.13], [0, 0.93, 0.1]],
  medium: GIFTS_MEDIUM,
  large: [...GIFTS_MEDIUM, [-0.88, 0.3, 0.08], [0.88, 0.3, 0.09]],
}
const SIZE_SCALE = { small: 0.82, medium: 1, large: 1.14 } as const
const HOME = new THREE.Vector3(0, 0.9, 9.2)
const CAM_TARGET = new THREE.Vector3(0, -0.35, 0)
const TARGET_MIN = new THREE.Vector3(-1.6, -2.2, -1.6)
const TARGET_MAX = new THREE.Vector3(1.6, 1.6, 1.6)

export class SnowglobeRenderer {
  readonly canvas: HTMLCanvasElement
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200)
  private controls: OrbitControls
  private root = new THREE.Group()
  private glass: THREE.Mesh | null = null
  private ground: THREE.Group | null = null
  private base: THREE.Group | null = null
  private content = new THREE.Group()
  private built: Built[] = []
  private snow: SnowSystem | null = null
  private stars: THREE.Points
  private hemi = new THREE.HemisphereLight()
  private key = new THREE.DirectionalLight()
  private warm = new THREE.PointLight('#ffb366', 0, 4.5, 1.6)
  private rim = new THREE.SpotLight('#ffd9a0', 0, 12, 0.5, 0.8)
  private keys: Record<string, string> = {}
  private cfg: SceneConfig | null = null
  private models = new ModelLibrary()
  private modelsReady = false
  private modelsSettled = false
  private plaque: THREE.Group | null = null
  private train: Built | null = null
  private time = 0
  private last = performance.now()
  private fly: { t: number; from: THREE.Vector3; to: THREE.Vector3 } | null = null
  private ro: ResizeObserver
  private bgDay = gradientTexture('#a9c8e8', '#eadfd2', '#f5ead8')
  private bgNight = gradientTexture('#050a1c', '#16224a', '#2c2a4a')
  private notePulse = 0

  constructor(private container: HTMLElement, private opts: RendererOptions) {
    const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: opts.fixedTime !== undefined })
    r.toneMapping = THREE.ACESFilmicToneMapping
    r.outputColorSpace = THREE.SRGBColorSpace
    r.shadowMap.type = THREE.PCFShadowMap
    this.renderer = r
    this.canvas = r.domElement
    container.appendChild(this.canvas)

    this.buildEnvironment()
    // iOS drops the GL context when backgrounded; the PMREM env target isn't restored automatically.
    this.canvas.addEventListener('webglcontextlost', (e) => e.preventDefault())
    this.canvas.addEventListener('webglcontextrestored', () => this.buildEnvironment())
    // Turn the studio light boxes so their reflections sit on the glass rim, not over the tree.
    this.scene.environmentRotation.set(0.5, 2.3, 0)

    this.camera.position.set(0, 0.9, 9.2)
    this.controls = new OrbitControls(this.camera, this.canvas)
    this.controls.target.copy(CAM_TARGET)
    this.controls.enableDamping = true
    // Desktop: drag = orbit, wheel = zoom toward cursor, right-drag = pan.
    // Touch: one finger = orbit, pinch = zoom, two-finger drag = pan.
    this.controls.enablePan = true
    this.controls.screenSpacePanning = true
    this.controls.zoomToCursor = true
    this.controls.zoomSpeed = 0.9
    this.controls.rotateSpeed = 0.7
    this.controls.minDistance = 1.6
    this.controls.maxDistance = 13
    this.controls.minPolarAngle = 0.35
    this.controls.maxPolarAngle = 1.72
    this.controls.autoRotateSpeed = 0.6
    this.controls.autoRotate = opts.autoRotate ?? true
    this.controls.addEventListener('start', () => (this.controls.autoRotate = false))

    this.key.position.set(4, 7, 4)
    this.key.shadow.mapSize.set(1024, 1024)
    const sc = this.key.shadow.camera
    sc.left = sc.bottom = -2.4
    sc.right = sc.top = 2.4
    sc.near = 1
    sc.far = 20
    this.key.shadow.bias = -0.0008
    this.key.shadow.normalBias = 0.02
    this.warm.position.set(0.3, -0.1, 1.1)
    this.rim.position.set(-3, 5, -4)
    this.rim.target.position.set(0, -1, 0)
    this.scene.add(this.hemi, this.key, this.warm, this.rim, this.rim.target, this.root)
    this.content.position.y = GROUND_Y
    this.root.add(this.content)

    // Night sky stars
    const rng = mulberry32(7)
    const sp = new Float32Array(600 * 3)
    for (let i = 0; i < 600; i++) {
      const th = rng() * Math.PI * 2
      const ph = Math.acos(rng() * 0.9)
      sp.set([Math.sin(ph) * Math.cos(th) * 60, Math.cos(ph) * 60 - 8, Math.sin(ph) * Math.sin(th) * 60], i * 3)
    }
    const sg = new THREE.BufferGeometry()
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3))
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#dfe8ff', size: 0.18, sizeAttenuation: true, transparent: true, opacity: 0.8 }))
    this.scene.add(this.stars)

    this.ro = new ResizeObserver(() => this.resize())
    this.ro.observe(container)
    this.resize()

    void this.models.load().then((ok) => {
      this.modelsSettled = true
      if (ok) {
        this.modelsReady = true
        delete this.keys.content
      }
      if (this.cfg && (ok || this.opts.fixedTime !== undefined)) this.apply(this.cfg)
    })

    if (opts.fixedTime === undefined) r.setAnimationLoop(() => this.frame())
  }

  private buildEnvironment() {
    const pmrem = new THREE.PMREMGenerator(this.renderer)
    this.scene.environment?.dispose()
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    pmrem.dispose()
  }

  setQuality(q: Quality) {
    if (q === this.opts.quality) return
    this.opts.quality = q
    this.keys = {}
    if (this.cfg) this.apply(this.cfg)
    this.resize()
  }

  /** Rebuild only the parts of the scene whose config changed. */
  apply(cfg: SceneConfig) {
    this.cfg = cfg
    const s = cfg.scene
    const q = this.opts.quality
    const changed = (k: string, v: unknown) => {
      const j = JSON.stringify(v)
      if (this.keys[k] === j) return false
      this.keys[k] = j
      return true
    }

    this.renderer.shadowMap.enabled = q === 'high'
    this.key.castShadow = q === 'high'

    if (changed('glass', q)) {
      if (this.glass) this.swap(this.glass, null)
      this.glass = buildGlass(q)
      this.root.add(this.glass)
    }
    if (changed('ground', s.seed)) {
      if (this.ground) this.swap(this.ground, null)
      this.ground = buildGround(mulberry32(s.seed + 1))
      this.root.add(this.ground)
    }
    if (changed('base', [s.base.style, s.seed])) {
      if (this.base) this.swap(this.base, null)
      this.base = buildBase(s.base, mulberry32(s.seed + 2))
      this.scene.add(this.base)
      delete this.keys.plaque
    }
    if (changed('plaque', [s.base.engraving, s.base.style])) {
      if (this.plaque) this.swap(this.plaque, null)
      this.plaque = buildPlaque(s.base)
      this.scene.add(this.plaque)
    }
    if (changed('size', s.globe.size)) {
      const k = SIZE_SCALE[s.globe.size]
      // Scale glass + contents; base stays put, so lift the globe to sit on it.
      this.root.scale.setScalar(k)
      this.root.position.y = -1.5 * (1 - k)
      // Dolly so bigger globes still fit the frame.
      const d = HOME.length() * (0.15 + 0.85 * k) * (k > 1 ? 1.08 : 1)
      this.home.setLength(d)
      const off = this.camera.position.clone().sub(this.controls.target)
      off.setLength(off.length() * (d / this.homeDist))
      this.camera.position.copy(this.controls.target).add(off)
      this.homeDist = d
    }
    // Train speed is applied live (no rebuild, no recompiling shaders, no teleporting train).
    const structure = s.accessories.map((a) => (a.type === 'train' || a.type === 'sleigh' ? { ...a, speed: 0 } : a))
    if (changed('content', [structure, s.seed, this.modelsReady, s.globe.size])) this.buildContent(cfg)
    const tr = findAccessory(cfg, 'train') ?? findAccessory(cfg, 'sleigh')
    if (tr) this.train?.setSpeed?.(tr.speed)
    if (changed('snow', [s.environment.snowIntensity, s.environment.snowStyle, s.seed, q])) {
      if (this.snow) this.swap(this.snow.object, null)
      const n = Math.round(s.environment.snowIntensity * (q === 'high' ? 1400 : 800))
      this.snow = n > 0 ? new SnowSystem(n, mulberry32(s.seed + 3), s.environment.snowStyle) : null
      if (this.snow) this.root.add(this.snow.object)
    }
    if (changed('light', s.environment.lighting)) this.applyLighting(s.environment.lighting)

    if (this.opts.fixedTime !== undefined) this.renderFixed(this.opts.fixedTime)
  }

  private swap(old: THREE.Object3D, parent: THREE.Object3D | null) {
    old.parent?.remove(old)
    disposeObject(old)
    if (parent) parent.add(old)
  }

  private buildContent(cfg: SceneConfig) {
    for (const b of this.built) b.dispose?.()
    for (const c of [...this.content.children]) this.swap(c, null)
    this.built = []
    this.train = null
    const rng = mulberry32(cfg.scene.seed)
    const lib = this.modelsReady ? this.models : undefined
    const place = (b: Built, x: number, z: number, rotY = 0) => {
      b.object.position.set(x, 0, z)
      b.object.rotation.y = rotY
      b.object.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) o.castShadow = o.receiveShadow = !o.userData.noShadow
      })
      this.content.add(b.object)
      this.built.push(b)
    }
    const glb = (key: Parameters<ModelLibrary['instance']>[0], size: number, anim?: Built['update']): Built | null => {
      const m = lib?.instance(key, size)
      return m ? { object: m, update: anim } : null
    }

    // ── Fewer pieces → each one bigger, so a sparse globe doesn't look empty; 7+ keeps today's sizes.
    // Little characters grow most; big pieces (tree, cottage) grow less so they don't crowd the ring.
    const n = cfg.scene.accessories.length
    const countBoost = 1 + 0.4 * Math.min(1, Math.max(0, (7 - n) / 5)) // n ≤ 2 → 1.4, n ≥ 7 → 1
    // The small globe is a chunkier world: everything ~1.5-1.9× (otherwise small and large look alike).
    // Caps keep the tallest piece (the tree, ~2.3 tall at 1.35) well inside the glass.
    const size = cfg.scene.globe.size
    const small = size === 'small'
    const boost = Math.min(1.9, countBoost * (small ? 1.5 : 1))
    const bigBoost = Math.min(small ? 1.35 : 1.25, (1 + (countBoost - 1) * 0.45) * (small ? 1.25 : 1))
    const giftBoost = Math.min(1.6, boost)
    const grow = (b: Built, k: number) => b.object.scale.multiplyScalar(k)

    // ── Layout: the first "big" piece takes the center; a second one moves to the back-left, smaller.
    const tree = findAccessory(cfg, 'christmas-tree')
    const carousel = findAccessory(cfg, 'carousel')
    const BACK_LEFT: [number, number] = [-0.55, -0.45]
    const backLeftTaken = Boolean(tree && carousel)
    // With the cottage, the carousel shrinks to house scale; then the tree keeps the center at full
    // size and the little carousel takes the back-left spot instead.
    const miniCarousel = Boolean(carousel && findAccessory(cfg, 'cottage'))
    const treeAside = Boolean(carousel && !miniCarousel)
    if (tree) {
      // Each style maps to its own Kenney model; if that model isn't installed, use the procedural
      // tree of the same style (never a different-looking GLB, so the option always visibly changes).
      const key = tree.variant === 'classic' ? 'tree-classic' : tree.variant === 'pine' ? 'tree-pine' : 'christmas-tree'
      const model = lib?.instance(key, 1.7)
      const t = model ? (tree.variant === 'pine' ? decorateGlbTree(model) : addBaubles(model)) : buildTree(tree.variant, rng)
      place(t, ...(treeAside ? BACK_LEFT : ([0, 0] as [number, number])), rng() * Math.PI)
      if (treeAside) t.object.scale.multiplyScalar(0.45)
      else grow(t, bigBoost)
    }
    if (carousel) {
      const c = buildCarousel(mulberry32(cfg.scene.seed + 7)) // own stream: toggling it won't reshuffle gifts
      if (miniCarousel) {
        // With the cottage it reads as the same miniature scale: about the house's height (+ its spire).
        const houseH = size === 'large' ? 0.3 : 0.36 * bigBoost
        const h1 = new THREE.Box3().setFromObject(c.object).max.y
        c.object.scale.setScalar((houseH * 1.25) / h1)
      } else c.object.scale.setScalar((tree ? 1.3 : 1.45) * (small ? 1.2 : 1)) // 1.45 keeps the drum clear of the front gifts
      if (miniCarousel && tree) place(c, ...BACK_LEFT)
      else place(c, 0, 0)
    }
    const village = Boolean(findAccessory(cfg, 'cottage')) && size === 'large' // large globe: a 3-house village
    if (village) place(buildVillage(mulberry32(cfg.scene.seed + 12), lib), 0, 0)
    else if (findAccessory(cfg, 'cottage')) {
      const g = glb('cottage', 0.36)
      if (g) Object.assign(g, glowWindows(g.object))
      const c = g ?? buildCottage(mulberry32(cfg.scene.seed + 8))
      const nearTree = tree && !treeAside
      place(c, nearTree ? 0.62 : 0.6, nearTree ? -0.58 : -0.52, -0.75)
      if (!g && nearTree) c.object.scale.setScalar(0.85)
      grow(c, bigBoost)
    }
    // ── Little characters: each gets a random free spot from the seed (⟳ Reshuffle = new seed), so a
    // shared link always shows the same arrangement. Fixed claim order: toggling one doesn't move the rest.
    // Front row (staggered x, so nobody hides behind anybody) + spots beside / behind the centerpiece.
    const slots: Array<[number, number]> = small
      ? // Small globe: bigger pieces, so spots sit further out on one ring (r ≈ 0.85, still inside the
        // track's inner rail ≈ 1.07), leaving the front-center for the gifts under the tree.
        [[-0.82, 0.22], [-0.47, 0.72], [0.47, 0.72], [0.82, 0.22]]
      : [[-0.66, 0.5], [-0.22, treeAside || (carousel && !miniCarousel) ? 0.8 : 0.62], [0.22, treeAside || (carousel && !miniCarousel) ? 0.8 : 0.62], [0.66, 0.5], [-0.92, -0.1]]
    // (the carousel deck reaches further out, so the two front-center spots step forward)
    if (!small && !village) slots.push([0.92, -0.1]) // the village's third house stands there
    if (!backLeftTaken) slots.push(small ? [-0.7, -0.48] : [-0.62, -0.55])
    if (!findAccessory(cfg, 'cottage')) slots.push(small ? [0.7, -0.48] : [0.62, -0.55])
    const srng = mulberry32(cfg.scene.seed + 11)
    const shuffle = () => {
      const o = [...slots]
      for (let i = o.length - 1; i > 0; i--) {
        const j = Math.floor(srng() * (i + 1))
        ;[o[i], o[j]] = [o[j]!, o[i]!]
      }
      return o
    }
    // The camera looks in almost level, so two characters at a similar x overlap on screen: prefer a
    // shuffle where the five spots in use are well spread out (deterministic: same seed → same pick).
    const crowding = (o: Array<[number, number]>) => {
      let n = 0
      for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if (Math.abs(o[i]![0] - o[j]![0]) < 0.28) n++
      return n
    }
    let order = shuffle()
    for (let k = 0; k < 40 && crowding(order) > 0; k++) {
      const o = shuffle()
      if (crowding(o) < crowding(order)) order = o
    }
    const spot = {} as Record<'snowman' | 'santa' | 'penguin' | 'elves' | 'reindeer', { x: number; z: number; rot: number; phase: number }>
    for (const [i, k] of (['snowman', 'santa', 'penguin', 'elves', 'reindeer'] as const).entries()) {
      const [x, z] = order[i]!
      // Face roughly toward the viewer (models face +x; rotation.y = atan2(-dz, dx)), with a little wobble.
      const rot = Math.atan2(-(4 - z), -x) + (srng() - 0.5) * 0.8
      spot[k] = { x, z, rot, phase: srng() * 100 }
    }
    const at = (b: Built, k: keyof typeof spot) => {
      place(b, spot[k].x, spot[k].z, spot[k].rot)
      grow(b, boost)
    }
    if (findAccessory(cfg, 'elves')) at(buildElves(), 'elves')
    if (findAccessory(cfg, 'penguin')) at(buildPenguin(), 'penguin')
    if (findAccessory(cfg, 'shooting-star')) place(buildShootingStar(mulberry32(cfg.scene.seed + 9)), 0, 0)
    const train = findAccessory(cfg, 'train')
    const sleigh = findAccessory(cfg, 'sleigh')
    if (train) {
      // Longer train in bigger globes; the large one adds a wagon heaped with presents.
      const cars = size === 'large' ? 5 : size === 'medium' ? 3 : 2
      this.train = buildTrain(train.variant, train.speed, rng, lib, cars, size === 'large' ? 2 : -1)
      place(this.train, 0, 0)
    } else if (sleigh) {
      // Train and sleigh share the loop; the editor keeps them exclusive (train wins in a crafted link).
      // Santa + sleigh → Santa rides in it (and isn't on the ground). Sleigh alone → empty sleigh.
      this.train = buildSleighRide(sleigh.speed, mulberry32(cfg.scene.seed + 10), lib, Boolean(findAccessory(cfg, 'santa')))
      place(this.train, 0, 0)
    }
    if (findAccessory(cfg, 'santa') && !(sleigh && !train)) at(glb('santa', 0.5) ?? buildSanta(), 'santa')
    if (findAccessory(cfg, 'reindeer')) {
      const g = glb('reindeer', 0.44)
      at(idleReindeer(g ?? buildReindeer(), spot.reindeer.phase), 'reindeer')
    }
    if (findAccessory(cfg, 'snowman')) {
      const g = glb('snowman', 0.46)
      // The procedural snowman faces +z; turn it so it faces +x like everything else.
      const sm = g ?? (() => {
        const b = buildSnowman()
        const w = new THREE.Group()
        w.add(b.object)
        w.rotation.y = Math.PI / 2
        return { object: w }
      })()
      at(idleSway(sm, spot.snowman.phase), 'snowman')
    }
    if (findAccessory(cfg, 'gift-box')) {
      const sample = lib?.instance('gift', 1)
      if (sample) {
        disposeObject(sample)
        const g = new THREE.Group()
        for (const [i, [x, z, s]] of GIFT_SPOTS[size].entries()) {
          const m = lib!.instance('gift', s)!
          tintGift(m, GIFT_TONES[(i + Math.floor(rng() * 3)) % 3]!) // a mix of red, green and yellow
          m.position.set(x, 0, z)
          m.rotation.y = rng() * Math.PI
          g.add(m)
        }
        place({ object: g }, 0, 0)
        for (const c of g.children) c.scale.multiplyScalar(giftBoost)
      } else {
        const gifts = buildGifts(rng, GIFT_SPOTS[size])
        place(gifts, 0, 0)
        for (const c of gifts.object.children) c.scale.multiplyScalar(giftBoost)
      }
    }
  }

  private applyLighting(mode: SceneConfig['scene']['environment']['lighting']) {
    const night = mode === 'winter-night'
    this.scene.background = night ? this.bgNight : this.bgDay
    this.stars.visible = night
    this.hemi.color.set(night ? '#4a5d9a' : '#e3f0ff')
    this.hemi.groundColor.set(night ? '#140f1e' : '#f1e3cf')
    this.hemi.intensity = night ? 0.35 : 1.1
    this.key.color.set(night ? '#a9bdff' : '#fff0d4')
    this.key.intensity = night ? 0.7 : 2.4
    this.warm.intensity = night ? 2.6 : 0.6
    this.rim.intensity = night ? 40 : 15
    this.scene.environmentIntensity = night ? 0.35 : 0.6
    this.renderer.toneMappingExposure = night ? 1.15 : 1.0
    setLightBoost(night ? 2.2 : 0.7)
  }

  /** Called on each music note: fairy lights flash, warm light breathes. */
  pulse() {
    this.notePulse = 1
    for (const b of this.built) b.pulse?.()
  }

  shake(strength = 1) {
    this.snow?.shake(strength)
  }

  /** Return to the default framing (smoothly). */
  resetView() {
    this.controls.target.copy(CAM_TARGET)
    this.fly = { t: 0, from: this.camera.position.clone(), to: this.home.clone() }
  }

  /** Cinematic camera move used when a recipient opens the gift. */
  flyIn() {
    const to = this.home.clone()
    const from = new THREE.Vector3(0, 6, 15)
    this.camera.position.copy(from)
    this.fly = { t: 0, from, to }
  }

  private frame() {
    const now = performance.now()
    const dt = Math.min(0.05, (now - this.last) / 1000)
    this.last = now
    this.time += dt
    this.step(this.time, dt)
    if (this.fly) {
      this.fly.t = Math.min(1, this.fly.t + dt / 3)
      const e = 1 - (1 - this.fly.t) ** 3
      this.camera.position.lerpVectors(this.fly.from, this.fly.to, e)
      if (this.fly.t >= 1) this.fly = null
    }
    this.controls.target.clamp(TARGET_MIN, TARGET_MAX)
    this.controls.update(dt)
    this.renderer.render(this.scene, this.camera)
  }

  private step(t: number, dt: number) {
    for (const b of this.built) b.update?.(t, dt)
    this.snow?.update(t, dt)
    this.notePulse = Math.max(0, this.notePulse - dt * 2.5)
    const night = this.keys.light?.includes('night')
    this.warm.intensity = (night ? 2.6 : 0.6) + this.notePulse * (night ? 2.5 : 0.8)
  }

  private renderFixed(t: number) {
    const cfg = this.cfg
    if (!cfg) return
    // Rebuild all animated state, then simulate from 0 — the frame depends only on (config, t).
    this.buildContent(cfg)
    if (this.snow) this.swap(this.snow.object, null)
    const n = Math.round(cfg.scene.environment.snowIntensity * (this.opts.quality === 'high' ? 1400 : 800))
    this.snow = n > 0 ? new SnowSystem(n, mulberry32(cfg.scene.seed + 3), cfg.scene.environment.snowStyle) : null
    if (this.snow) this.root.add(this.snow.object)
    const dt = 1 / 60
    for (let s = 0; s * dt < t; s++) this.step(s * dt, dt)
    this.controls.update()
    this.renderer.render(this.scene, this.camera)
    // Ready only once GLB models have loaded (or failed), so captures never show fallbacks mid-swap.
    if (this.modelsSettled) (window as unknown as { __SNOWGLOBE_READY?: boolean }).__SNOWGLOBE_READY = true
  }

  private home = HOME.clone()
  private homeDist = HOME.length()
  private inset = { right: 0, bottom: 0, left: 0 }
  /** Keep the globe centered in the area not covered by UI panels (px). */
  setInsets(right: number, bottom: number, left = 0) {
    this.inset = { right, bottom, left }
    this.resize()
  }

  private resize() {
    const w = this.container.clientWidth || 1
    const h = this.container.clientHeight || 1
    const { right, bottom, left } = this.inset
    const fw = w + right + left
    const fh = h + bottom
    if (right || bottom || left) this.camera.setViewOffset(fw, fh, right, bottom, w, h)
    else this.camera.clearViewOffset()
    const cap = this.opts.quality === 'high' ? 2 : 1.25
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, cap))
    this.renderer.setSize(w, h, false)
    this.camera.aspect = fw / fh
    // Keep the whole globe in frame on tall phones.
    // Vertical FOV, widened on narrow screens so the globe (≈28° wide) always fits horizontally.
    const a = fw / fh
    const fitH = (2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(15)) / a) * 180) / Math.PI
    this.camera.fov = Math.max(32, fitH)
    this.camera.updateProjectionMatrix()
    if (this.opts.fixedTime !== undefined && this.cfg) this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    this.renderer.setAnimationLoop(null)
    this.ro.disconnect()
    this.controls.dispose()
    disposeObject(this.scene)
    this.renderer.dispose()
    this.canvas.remove()
  }
}


/** Snowman idle: rocks gently side to side on its round bottom (pivot at the base, forward = +x). */
function idleSway(b: Built, phase: number): Built {
  const pivot = new THREE.Group()
  pivot.add(b.object)
  const inner = b.update
  return {
    ...b,
    object: pivot,
    update: (t, dt) => {
      inner?.(t, dt)
      const u = t + phase
      pivot.rotation.x = Math.sin(u * 1.6) * 0.09 // side to side
      pivot.rotation.z = Math.sin(u * 0.8 + 1) * 0.02
    },
  }
}

/** Reindeer idle: slow breathing, and every few seconds it lifts its head (whole body tips up from the hind legs). */
function idleReindeer(b: Built, phase: number): Built {
  b.object.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(b.object)
  const rear = box.min.x // forward = +x, so the hind legs are at min x
  const pivot = new THREE.Group() // sits at the hind feet
  pivot.position.x = rear
  b.object.position.x -= rear
  pivot.add(b.object)
  const outer = new THREE.Group()
  outer.add(pivot)
  const inner = b.update
  return {
    ...b,
    object: outer,
    update: (t, dt) => {
      inner?.(t, dt)
      const u = t + phase
      const breath = Math.sin(u * 2.1) * 0.5 + 0.5
      pivot.scale.set(1, 1 + breath * 0.025, 1 + breath * 0.035) // chest rises and widens
      // Look-up: ease in, hold, ease out, once every ~7 s.
      const c = (u % 7) / 7
      const lift = c < 0.55 ? 0 : Math.sin(((c - 0.55) / 0.45) * Math.PI) ** 2
      pivot.rotation.z = lift * 0.035 // small enough that the front hooves stay planted
    },
  }
}
