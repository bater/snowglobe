import { describe, expect, it } from 'vitest'
import { TRACK_IDS } from '../schema/scene'
import { midiToFreq, pitchToMidi, TRACKS } from './tracks'

describe('music tracks', () => {
  it('has a track for every id and every pitch is valid', () => {
    for (const id of TRACK_IDS) expect(TRACKS.find((t) => t.id === id)).toBeDefined()
    for (const t of TRACKS) {
      expect(t.notes.length).toBeGreaterThan(10)
      for (const n of t.notes) expect(() => pitchToMidi(n.pitch)).not.toThrow()
    }
  })
  it('converts pitches', () => {
    expect(pitchToMidi('A4')).toBe(69)
    expect(pitchToMidi('C4')).toBe(60)
    expect(midiToFreq(69)).toBe(440)
  })
})
