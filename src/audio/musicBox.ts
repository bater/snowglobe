/** Synthesized music-box engine (Web Audio). No samples, no streaming. */
import { getTrack, midiToFreq, pitchToMidi, type MusicTrack } from './tracks'

const LOOKAHEAD_S = 0.2
const TICK_MS = 25
const LOOP_GAP_BEATS = 2

export class MusicBox {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private timer: number | null = null
  private track: MusicTrack = getTrack('silent-night')
  private idx = 0
  private loopStart = 0
  private volume = 0.6
  private recordings: Record<string, { file: string }> | null = null
  private buffers = new Map<string, Promise<AudioBuffer | null>>()
  private gen = 0
  private source: AudioBufferSourceNode | null = null
  private beatTimer: number | null = null
  playing = false
  /** Called (approximately) when each note sounds — used to pulse tree lights. */
  onNote: ((midi: number) => void) | null = null

  private ensure(): AudioContext {
    if (this.ctx) return this.ctx
    const ctx = new AudioContext()
    const master = ctx.createGain()
    master.gain.value = this.volume
    const dry = ctx.createGain()
    const wet = ctx.createGain()
    wet.gain.value = 0.28
    const verb = ctx.createConvolver()
    verb.buffer = makeImpulse(ctx, 2.4)
    master.connect(dry).connect(ctx.destination)
    master.connect(verb).connect(wet).connect(ctx.destination)
    this.ctx = ctx
    this.master = master
    return ctx
  }

  /** Must be called from a user gesture the first time (iOS autoplay policy). */
  async play(trackId?: string): Promise<void> {
    if (trackId) this.track = getTrack(trackId)
    // Every play/stop bumps the generation; a call that resumes after a newer one simply bails,
    // so overlapping calls (double taps, fast track switching) can never start two sources.
    const gen = ++this.gen
    this.stopScheduler()
    this.playing = true
    const ctx = this.ensure()
    if (ctx.state !== 'running') await ctx.resume()
    const id = this.track.id
    const buf = await this.recording(ctx, id)
    if (gen !== this.gen) return
    if (buf) {
      // Licensed recording available (public/music/manifest.json) — loop it.
      const src = ctx.createBufferSource()
      src.buffer = buf
      src.loop = true
      src.connect(this.master!)
      src.start()
      this.source = src
      const ms = (60 / this.track.bpm) * 1000
      this.beatTimer = window.setInterval(() => this.onNote?.(72), ms)
      return
    }
    this.idx = 0
    this.loopStart = ctx.currentTime + 0.1
    this.timer = window.setInterval(() => this.schedule(), TICK_MS)
    this.schedule()
  }

  /** Fetch+decode a recording if one is listed in /music/manifest.json; null → use the synth. */
  private recording(ctx: AudioContext, id: string): Promise<AudioBuffer | null> {
    let p = this.buffers.get(id)
    if (!p) {
      // Keep only the current track's decoded PCM (tens of MB each) — drop the others.
      this.buffers.clear()
      p = this.loadRecording(ctx, id)
      this.buffers.set(id, p)
    }
    return p
  }

  private async loadRecording(ctx: AudioContext, id: string): Promise<AudioBuffer | null> {
    const base = import.meta.env.BASE_URL + 'music/'
    if (!this.recordings) {
      try {
        const res = await fetch(base + 'manifest.json')
        this.recordings = res.ok ? await res.json() : {}
      } catch {
        this.recordings = {}
      }
    }
    const file = this.recordings?.[id]?.file
    if (!file || !/^[\w.-]+\.(mp3|m4a|ogg)$/.test(file)) return null
    try {
      const data = await (await fetch(base + file)).arrayBuffer()
      return await ctx.decodeAudioData(data)
    } catch {
      return null
    }
  }

  stop(): void {
    this.gen++
    this.playing = false
    this.stopScheduler()
  }

  setTrack(trackId: string): void {
    if (trackId === this.track.id) return
    this.track = getTrack(trackId)
    if (this.playing) void this.play()
  }

  setVolume(v: number): void {
    this.volume = v
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05)
  }

  private stopScheduler() {
    if (this.timer !== null) clearInterval(this.timer)
    if (this.beatTimer !== null) clearInterval(this.beatTimer)
    this.timer = this.beatTimer = null
    try {
      this.source?.stop()
    } catch {
      /* already stopped */
    }
    this.source = null
  }

  private schedule() {
    const ctx = this.ctx
    if (!ctx || !this.playing) return
    const spb = 60 / this.track.bpm
    const horizon = ctx.currentTime + LOOKAHEAD_S
    for (;;) {
      if (this.idx >= this.track.notes.length) {
        this.loopStart += (this.track.length + LOOP_GAP_BEATS) * spb
        this.idx = 0
      }
      const n = this.track.notes[this.idx]!
      const at = this.loopStart + n.time * spb
      if (at > horizon) break
      const midi = pitchToMidi(n.pitch) + this.track.transpose
      if (at >= ctx.currentTime - 0.05) {
        this.pluck(midiToFreq(midi), Math.max(at, ctx.currentTime))
        const delay = Math.max(0, (at - ctx.currentTime) * 1000)
        window.setTimeout(() => this.onNote?.(midi), delay)
      }
      this.idx++
    }
  }

  /** One music-box tine: bright attack, inharmonic partials, long exponential decay. */
  private pluck(freq: number, t: number) {
    const ctx = this.ctx!
    const vel = 0.22 * (0.85 + Math.random() * 0.3)
    const partials: Array<[ratio: number, gain: number, decay: number]> = [
      [1, 1, 2.2],
      [2, 0.22, 0.9],
      [5.4, 0.06, 0.18],
      [8.9, 0.025, 0.08],
    ]
    for (const [ratio, gain, decay] of partials) {
      const f = freq * ratio
      if (f > 16000) continue
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = f
      const g = ctx.createGain()
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(vel * gain, t + 0.003)
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay)
      osc.connect(g).connect(this.master!)
      osc.start(t)
      osc.stop(t + decay + 0.05)
    }
  }
}

function makeImpulse(ctx: AudioContext, seconds: number): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds)
  const buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3
  }
  return buf
}
