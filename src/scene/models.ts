/**
 * Optional GLB model library. Reads /models/manifest.json; any model listed there replaces
 * its procedural fallback. Missing manifest / failed loads are silently ignored.
 */
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

export type ModelKey =
  | 'santa' | 'reindeer' | 'christmas-tree' | 'snowman' | 'gift' | 'train-engine' | 'train-car'
  | 'cottage' | 'sleigh' | 'lantern' | 'candy-cane' | 'tree-classic' | 'tree-pine'
type Axis = '+x' | '-x' | '+z' | '-z'
interface Entry {
  file: string
  forward?: Axis
}

/** Rotation about Y that turns `from` into +x (our canonical "forward"). */
const TO_PLUS_X: Record<Axis, number> = { '+x': 0, '-z': -Math.PI / 2, '-x': Math.PI, '+z': Math.PI / 2 }

export class ModelLibrary {
  private models = new Map<ModelKey, { scene: THREE.Object3D; forward: Axis }>()

  async load(baseUrl = import.meta.env.BASE_URL + 'models/'): Promise<boolean> {
    let manifest: Partial<Record<ModelKey, Entry>>
    try {
      const res = await fetch(baseUrl + 'manifest.json')
      if (!res.ok) return false
      manifest = await res.json()
    } catch {
      return false
    }
    const loader = new GLTFLoader()
    await Promise.all(
      (Object.entries(manifest) as Array<[ModelKey, Entry]>).map(async ([key, e]) => {
        if (!e?.file || !/^[\w.-]+\.glb$/.test(e.file)) return
        try {
          const gltf = await loader.loadAsync(baseUrl + e.file)
          this.models.set(key, { scene: gltf.scene, forward: e.forward ?? '+z' })
        } catch (err) {
          console.warn('[models] failed to load', key, err)
        }
      }),
    )
    return this.models.size > 0
  }

  has(key: ModelKey): boolean {
    return this.models.has(key)
  }

  /**
   * Clone, normalize to `size` (height, or length along forward when byLength), sit on y=0,
   * centered on x/z, facing +x.
   */
  instance(key: ModelKey, size: number, byLength = false): THREE.Group | null {
    const m = this.models.get(key)
    if (!m) return null
    const inner = m.scene.clone(true)
    inner.rotation.y = TO_PLUS_X[m.forward]
    const holder = new THREE.Group()
    holder.userData.shared = true
    holder.add(inner)
    holder.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(holder)
    const dim = box.getSize(new THREE.Vector3())
    const s = size / Math.max(1e-6, byLength ? dim.x : dim.y)
    inner.scale.multiplyScalar(s)
    holder.updateMatrixWorld(true)
    box.setFromObject(holder)
    const c = box.getCenter(new THREE.Vector3())
    inner.position.x -= c.x
    inner.position.z -= c.z
    inner.position.y -= box.min.y
    holder.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.castShadow = o.receiveShadow = true
    })
    return holder
  }
}
