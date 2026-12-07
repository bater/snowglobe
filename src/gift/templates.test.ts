import { describe, expect, it } from 'vitest'
import { defaultConfig, parseConfig } from '../schema/scene'
import { applyTemplate, presetFits, TEMPLATE_IDS } from './templates'

describe('templates', () => {
  it.each(TEMPLATE_IDS)('%s is a valid scene that fits its globe', (id) => {
    expect(presetFits(id)).toBe(true)
    const base = defaultConfig()
    base.greeting = { to: 'Mia', from: 'Bater', message: 'old', openOn: 'day' }
    const cfg = applyTemplate(base, id, { message: 'Hello!', engraving: 'Hi' }, 42)
    expect(parseConfig(cfg)).toEqual(cfg)
    expect(cfg.greeting).toEqual({ to: 'Mia', from: 'Bater', message: 'Hello!', openOn: 'day' })
    expect(cfg.scene.seed).toBe(42)
    expect(cfg.scene.base.engraving).toBe('Hi')
    expect(base.greeting.message).toBe('old') // input untouched
  })
})
