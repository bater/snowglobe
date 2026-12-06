/**
 * Music-box arrangements of public-domain melodies (all composed pre-1900).
 * Compact notation: "PITCH:BEATS", default 1 beat, "r" = rest.
 */
import type { TRACK_IDS } from '../schema/scene'

export interface Note {
  pitch: string
  duration: number
  time: number
}
export interface MusicTrack {
  id: (typeof TRACK_IDS)[number]
  title: string
  bpm: number
  transpose: number
  notes: Note[]
  length: number
}

export function parseSeq(seq: string): { notes: Note[]; length: number } {
  const notes: Note[] = []
  let t = 0
  for (const tok of seq.trim().split(/\s+/)) {
    const [pitch = 'r', d] = tok.split(':')
    const duration = d ? Number(d) : 1
    if (!Number.isFinite(duration) || duration <= 0) throw new Error(`bad duration: ${tok}`)
    if (pitch !== 'r') notes.push({ pitch, duration, time: t })
    t += duration
  }
  return { notes, length: t }
}

const SEMIS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

export function pitchToMidi(p: string): number {
  const m = p.match(/^([A-G])(#|b)?(-?\d)$/)
  if (!m) throw new Error(`bad pitch: ${p}`)
  const acc = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0
  return 12 * (Number(m[3]) + 1) + (SEMIS[m[1]!] ?? 0) + acc
}

export const midiToFreq = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

function track(id: MusicTrack['id'], title: string, bpm: number, transpose: number, seq: string): MusicTrack {
  return { id, title, bpm, transpose, ...parseSeq(seq) }
}

export const TRACKS: MusicTrack[] = [
  track('silent-night', 'Silent Night', 76, 7, `
    G4:1.5 A4:.5 G4 E4:3  G4:1.5 A4:.5 G4 E4:3
    D5:2 D5 B4:3  C5:2 C5 G4:3
    A4:2 A4 C5:1.5 B4:.5 A4  G4:1.5 A4:.5 G4 E4:3
    A4:2 A4 C5:1.5 B4:.5 A4  G4:1.5 A4:.5 G4 E4:3
    D5:2 D5 F5:1.5 D5:.5 B4  C5:3 E5:3
    C5:1.5 G4:.5 E4 G4:1.5 F4:.5 D4  C4:6`),
  track('jingle-bells', 'Jingle Bells', 132, 12, `
    E4 E4 E4:2  E4 E4 E4:2  E4 G4 C4:1.5 D4:.5  E4:4
    F4 F4 F4:1.5 F4:.5  F4 E4 E4 E4:.5 E4:.5  E4 D4 D4 E4  D4:2 G4:2
    E4 E4 E4:2  E4 E4 E4:2  E4 G4 C4:1.5 D4:.5  E4:4
    F4 F4 F4:1.5 F4:.5  F4 E4 E4 E4:.5 E4:.5  G4 G4 F4 D4  C4:4`),
  track('deck-the-halls', 'Deck the Halls', 112, 12, `
    G4:1.5 F4:.5 E4 D4  C4 D4 E4 C4  D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5  C4 B3 C4:2
    G4:1.5 F4:.5 E4 D4  C4 D4 E4 C4  D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5  C4 B3 C4:2
    D4:1.5 E4:.5 F4 D4  E4:1.5 F4:.5 G4 D4  E4:.5 F#4:.5 G4 A4:.5 B4:.5 C5  B4 A4 G4:2
    G4:1.5 F4:.5 E4 D4  C4 D4 E4 C4  A4:.5 A4:.5 A4:.5 A4:.5 G4:1.5 F4:.5  E4 D4 C4:2`),
  track('o-christmas-tree', 'O Christmas Tree', 88, 12, `
    G3  C4:.75 C4:.25 C4:1.5 D4:.5  E4:.75 E4:.25 E4:1.5 E4:.5  D4:.5 E4:.5 F4 B3  D4 C4 G3
    C4:.75 C4:.25 C4:1.5 D4:.5  E4:.75 E4:.25 E4:1.5 E4:.5  D4:.5 E4:.5 F4 B3  C4:2 r
    G4:.5 G4:.5 E4:1.5 A4:.5  G4:.5 G4:.5 F4:1.5 F4:.5  F4:.5 F4:.5 D4:1.5 G4:.5  F4:.5 F4:.5 E4 G3
    C4:.75 C4:.25 C4:1.5 D4:.5  E4:.75 E4:.25 E4:1.5 E4:.5  D4:.5 E4:.5 F4 B3  C4:3`),
  track('we-wish-you', 'We Wish You a Merry Christmas', 120, 12, `
    G3  C4 C4:.5 D4:.5 C4:.5 B3:.5  A3 A3 A3  D4 D4:.5 E4:.5 D4:.5 C4:.5  B3 G3 G3
    E4 E4:.5 F4:.5 E4:.5 D4:.5  C4 A3 G3:.5 G3:.5  A3 D4 B3  C4:2 G3
    C4 C4 C4  B3:2 B3  C4 B3 A3  G3:2 D4  E4 D4 C4  G4 G3 G3:.5 G3:.5  A3 D4 B3  C4:3`),
]

export const getTrack = (id: string): MusicTrack => TRACKS.find((t) => t.id === id) ?? TRACKS[0]!
