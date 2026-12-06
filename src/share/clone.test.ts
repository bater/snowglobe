import { ref, toRaw } from 'vue'
import { expect, it } from 'vitest'
import { defaultConfig } from '../schema/scene'
import { encodeConfig, decodeConfig } from './codec'

// Regression: share link failed after toggling an accessory (nested reactive proxies).
it('a config edited through Vue reactivity can still be cloned and encoded', async () => {
  const cfg = ref(defaultConfig())
  const list = cfg.value.scene.accessories
  cfg.value.scene.accessories = [...list, { type: 'santa' }] // what EditorPanel.toggle does
  expect(() => structuredClone(toRaw(cfg.value))).toThrow() // the trap
  const plain = JSON.parse(JSON.stringify(cfg.value)) // what App.vue clone() does
  expect(await decodeConfig(await encodeConfig(plain))).toEqual(plain)
})
