/**
 * Scene configuration — the single source of truth.
 * Pure data + validation. Must not import Vue, Three.js or any platform code,
 * so that every saved globe can be re-rendered by any future renderer.
 */
import { z } from 'zod'

// Strip control characters (keep newlines in messages) and cap the length.
const cleanText = (max: number, allowNewlines = false) =>
  z
    .string()
    .max(max * 2)
    .transform((s) =>
      s
        .replace(allowNewlines ? /[\u0000-\u0009\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, '')
        .slice(0, max),
    )

export const TRACK_IDS = [
  'silent-night',
  'jingle-bells',
  'deck-the-halls',
  'o-christmas-tree',
  'we-wish-you',
] as const

export const TreeVariant = z.enum(['classic', 'snowy', 'pine'])
export const TrainVariant = z.enum(['steam-red', 'steam-green'])

export const Accessory = z.discriminatedUnion('type', [
  z.object({ type: z.literal('christmas-tree'), variant: TreeVariant }),
  z.object({ type: z.literal('train'), variant: TrainVariant, speed: z.number().min(0.2).max(3) }),
  z.object({ type: z.literal('santa') }),
  z.object({ type: z.literal('reindeer') }),
  z.object({ type: z.literal('gift-box') }),
  z.object({ type: z.literal('snowman') }),
  // v2 (additive — older builds drop unknown types via migrate(), so links stay compatible)
  z.object({ type: z.literal('carousel') }),
  z.object({ type: z.literal('cottage') }),
  z.object({ type: z.literal('shooting-star') }),
  z.object({ type: z.literal('elves') }),
  // Santa's flying sleigh — the alternative to the train (UI keeps them exclusive)
  z.object({ type: z.literal('sleigh'), speed: z.number().min(0.2).max(3) }),
  z.object({ type: z.literal('penguin') }),
])
export type Accessory = z.infer<typeof Accessory>
export type AccessoryType = Accessory['type']

export const SceneConfig = z.object({
  schemaVersion: z.literal(1),
  scene: z.object({
    theme: z.literal('christmas'),
    seed: z.number().int().min(0).max(2 ** 31 - 1),
    globe: z.object({
      size: z.enum(['small', 'medium', 'large']),
      material: z.literal('crystal'),
    }),
    base: z.object({
      style: z.enum(['wood', 'red', 'gold']),
      engraving: cleanText(32),
    }),
    environment: z.object({
      lighting: z.enum(['day', 'winter-night']),
      snowIntensity: z.number().min(0).max(1),
      /** Optional so links made before snow styles existed stay valid; absent = 'soft'. */
      snowStyle: z.enum(['soft', 'crystal', 'glitter']).optional(),
    }),
    accessories: z
      .array(Accessory)
      .max(16)
      .refine((a) => new Set(a.map((x) => x.type)).size === a.length, 'duplicate accessory'),
  }),
  music: z.object({
    trackId: z.enum(TRACK_IDS),
    volume: z.number().min(0).max(1),
  }),
  greeting: z.object({
    to: cleanText(40),
    from: cleanText(40),
    message: cleanText(280, true),
    /** "Don't open until…": a playful lock, not security. Optional so older links stay valid. */
    openOn: z.enum(['eve', 'day']).optional(),
    /** Which Christmas the lock is for, stamped when the link is made (so it never re-locks next year). */
    openYear: z.number().int().min(2025).max(2100).optional(),
  }),
})
export type SceneConfig = z.infer<typeof SceneConfig>

/** Serialized payload limit (spec: API payload ≤ 16 KB). */
export const MAX_PAYLOAD_BYTES = 16 * 1024

/**
 * How many pieces each globe size holds (the editor enforces it; links made before the limit
 * still render as they are).
 */
export const CAPACITY = { small: 5, medium: 8, large: 12 } as const

export function defaultConfig(): SceneConfig {
  return {
    schemaVersion: 1,
    scene: {
      theme: 'christmas',
      seed: 20261225,
      globe: { size: 'medium', material: 'crystal' },
      base: { style: 'wood', engraving: 'Merry Christmas' },
      environment: { lighting: 'winter-night', snowIntensity: 0.6 },
      accessories: [
        { type: 'christmas-tree', variant: 'classic' },
        { type: 'train', variant: 'steam-red', speed: 1 },
        { type: 'reindeer' },
        { type: 'gift-box' },
      ],
    },
    music: { trackId: 'silent-night', volume: 0.6 },
    greeting: { to: '', from: '', message: 'May your Christmas be filled with joy.' },
  }
}

const KNOWN_ACCESSORIES = new Set([
  'christmas-tree', 'train', 'santa', 'reindeer', 'gift-box', 'snowman',
  'carousel', 'cottage', 'shooting-star', 'elves', 'sleigh', 'penguin',
])

/**
 * Bring any stored payload up to the current schema before validation.
 * Shared links live forever: when bumping schemaVersion, add a step here — never break old links.
 */
export function migrate(input: unknown): unknown {
  if (!input || typeof input !== 'object') return input
  const raw = input as { schemaVersion?: unknown; scene?: { accessories?: unknown } }
  // v1 → (future) v2 migrations go here, keyed on raw.schemaVersion.
  // Drop accessory types this build doesn't know (e.g. a link made by a newer build) instead of failing.
  if (Array.isArray(raw.scene?.accessories)) {
    raw.scene.accessories = raw.scene.accessories.filter(
      (a) => a && typeof a === 'object' && KNOWN_ACCESSORIES.has((a as { type?: string }).type ?? ''),
    )
  }
  return raw
}

export function parseConfig(input: unknown): SceneConfig | null {
  const r = SceneConfig.safeParse(migrate(input))
  return r.success ? r.data : null
}

export function findAccessory<T extends AccessoryType>(
  cfg: SceneConfig,
  type: T,
): Extract<Accessory, { type: T }> | undefined {
  return cfg.scene.accessories.find((a) => a.type === type) as Extract<Accessory, { type: T }> | undefined
}
