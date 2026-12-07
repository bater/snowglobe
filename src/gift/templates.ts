/** One-tap starting points: a finished globe + a card starter, picked by who the gift is for. */
import { CAPACITY, type SceneConfig } from '../schema/scene'

export const TEMPLATE_IDS = ['love', 'family', 'friend', 'team', 'far'] as const
export type TemplateId = (typeof TEMPLATE_IDS)[number]

export const TEMPLATE_ICONS: Record<TemplateId, string> = { love: '💝', family: '🏡', friend: '🤝', team: '🎉', far: '✈️' }

type Scene = SceneConfig['scene']
type Preset = Pick<Scene, 'globe' | 'environment' | 'accessories'> & {
  base: Pick<Scene['base'], 'style'>
  trackId: SceneConfig['music']['trackId']
}

const PRESETS: Record<TemplateId, Preset> = {
  love: {
    globe: { size: 'medium', material: 'crystal' },
    environment: { lighting: 'winter-night', snowIntensity: 0.55, snowStyle: 'glitter' },
    base: { style: 'red' },
    accessories: [
      { type: 'christmas-tree', variant: 'classic' },
      { type: 'carousel' },
      { type: 'cottage' },
      { type: 'shooting-star' },
      { type: 'gift-box' },
    ],
    trackId: 'silent-night',
  },
  family: {
    globe: { size: 'large', material: 'crystal' },
    environment: { lighting: 'winter-night', snowIntensity: 0.6, snowStyle: 'soft' },
    base: { style: 'wood' },
    accessories: [
      { type: 'christmas-tree', variant: 'classic' },
      { type: 'train', variant: 'steam-red', speed: 1 },
      { type: 'cottage' },
      { type: 'snowman' },
      { type: 'santa' },
      { type: 'reindeer' },
      { type: 'gift-box' },
    ],
    trackId: 'o-christmas-tree',
  },
  friend: {
    globe: { size: 'medium', material: 'crystal' },
    environment: { lighting: 'day', snowIntensity: 0.65, snowStyle: 'crystal' },
    base: { style: 'wood' },
    accessories: [
      { type: 'christmas-tree', variant: 'snowy' },
      { type: 'train', variant: 'steam-green', speed: 1.3 },
      { type: 'snowman' },
      { type: 'penguin' },
      { type: 'elves' },
      { type: 'gift-box' },
    ],
    trackId: 'jingle-bells',
  },
  team: {
    globe: { size: 'medium', material: 'crystal' },
    environment: { lighting: 'day', snowIntensity: 0.5, snowStyle: 'soft' },
    base: { style: 'gold' },
    accessories: [
      { type: 'christmas-tree', variant: 'pine' },
      { type: 'sleigh', speed: 1 },
      { type: 'santa' },
      { type: 'elves' },
      { type: 'reindeer' },
      { type: 'gift-box' },
    ],
    trackId: 'we-wish-you',
  },
  far: {
    globe: { size: 'medium', material: 'crystal' },
    environment: { lighting: 'winter-night', snowIntensity: 0.6, snowStyle: 'crystal' },
    base: { style: 'gold' },
    accessories: [
      { type: 'christmas-tree', variant: 'snowy' },
      { type: 'cottage' },
      { type: 'shooting-star' },
      { type: 'gift-box' },
    ],
    trackId: 'silent-night',
  },
}

/**
 * Apply a template to the current config: replaces the globe, keeps the To/From names and
 * the open-on choice, and puts in the given (localized) engraving and card starter. Fresh seed, so each pick looks new.
 */
export function applyTemplate(cfg: SceneConfig, id: TemplateId, text: { message: string; engraving: string }, seed: number): SceneConfig {
  const p = PRESETS[id]
  const next: SceneConfig = JSON.parse(JSON.stringify(cfg))
  next.scene.globe = { ...p.globe }
  next.scene.environment = { ...p.environment }
  next.scene.base = { style: p.base.style, engraving: text.engraving }
  next.scene.accessories = JSON.parse(JSON.stringify(p.accessories))
  next.scene.seed = seed
  next.music.trackId = p.trackId
  next.greeting.message = text.message
  return next
}

/** For tests: every preset must fit its globe. */
export const presetFits = (id: TemplateId) => PRESETS[id].accessories.length <= CAPACITY[PRESETS[id].globe.size]
