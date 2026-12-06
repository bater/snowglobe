/** Local persistence: editor draft + gifts the user chose to keep. No account needed. */
import { parseConfig, type SceneConfig } from '../schema/scene'

const DRAFT = 'snowglobe:draft'
const RECEIVED = 'snowglobe:received'

export function loadDraft(): SceneConfig | null {
  try {
    return parseConfig(JSON.parse(localStorage.getItem(DRAFT) ?? 'null'))
  } catch {
    return null
  }
}
export function saveDraft(cfg: SceneConfig) {
  localStorage.setItem(DRAFT, JSON.stringify(cfg))
}

/** Before a remix replaces the editor contents, keep the previous draft recoverable. */
export function backupDraft(cfg: SceneConfig) {
  localStorage.setItem(DRAFT + '-backup', JSON.stringify(cfg))
}

export interface KeptGift {
  url: string
  from: string
  savedAt: string
  config: SceneConfig
}

type RawKept = Omit<KeptGift, 'config'> & { config: unknown }

function readRaw(): RawKept[] {
  try {
    const raw = JSON.parse(localStorage.getItem(RECEIVED) ?? '[]')
    return Array.isArray(raw) ? raw.filter((g) => g && typeof g.url === 'string') : []
  } catch {
    return []
  }
}

/** Display list: only entries this build can parse. Unparseable ones are kept in storage untouched. */
export function listKept(): KeptGift[] {
  return readRaw().flatMap((g) => {
    const config = parseConfig(g.config)
    return config ? [{ ...g, config }] : []
  })
}
export function keepGift(url: string, config: SceneConfig) {
  const list = readRaw().filter((g) => g.url !== url)
  list.unshift({ url, from: config.greeting.from, savedAt: new Date().toISOString(), config })
  localStorage.setItem(RECEIVED, JSON.stringify(list.slice(0, 50)))
}
export function removeKept(url: string) {
  localStorage.setItem(RECEIVED, JSON.stringify(readRaw().filter((g) => g.url !== url)))
}

/**
 * Remix a received globe: keep the world and music, start a reply card
 * addressed back to the original sender, with a fresh seed so it's yours.
 */
export function remix(received: SceneConfig): SceneConfig {
  const copy: SceneConfig = JSON.parse(JSON.stringify(received))
  copy.greeting = { to: received.greeting.from, from: received.greeting.to, message: '' }
  copy.scene.seed = Math.floor(Math.random() * 2 ** 31)
  return copy
}
