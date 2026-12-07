import { describe, expect, it } from 'vitest'
import { giftYear, timeLeft, unlockAt } from './lock'

describe('open-on lock', () => {
  it('locks until Christmas Eve / Day of the stamped year', () => {
    const now = new Date(2026, 11, 7, 10, 0)
    expect(unlockAt('day', now, 2026)).toEqual(new Date(2026, 11, 25))
    expect(unlockAt('eve', now, 2026)).toEqual(new Date(2026, 11, 24))
    expect(unlockAt(undefined, now, 2026)).toBeNull()
  })
  it('opens on the day and never re-locks in a later year', () => {
    expect(unlockAt('day', new Date(2026, 11, 25, 0, 0), 2026)).toBeNull()
    expect(unlockAt('eve', new Date(2026, 11, 24, 9, 0), 2026)).toBeNull()
    expect(unlockAt('day', new Date(2027, 10, 20), 2026)).toBeNull()
    expect(unlockAt('day', new Date(2027, 11, 20), 2026)).toBeNull()
  })
  it('a gift made after Christmas is for next Christmas', () => {
    expect(giftYear(new Date(2026, 11, 7))).toBe(2026)
    expect(giftYear(new Date(2026, 11, 25, 23))).toBe(2026)
    expect(giftYear(new Date(2026, 11, 27))).toBe(2027)
    expect(unlockAt('day', new Date(2026, 11, 27), 2027)).toEqual(new Date(2027, 11, 25))
  })
  it('links without a year only lock in December', () => {
    expect(unlockAt('day', new Date(2026, 11, 7))).toEqual(new Date(2026, 11, 25))
    expect(unlockAt('day', new Date(2027, 10, 20))).toBeNull()
  })
  it('counts down in days, hours and minutes', () => {
    expect(timeLeft(new Date(2026, 11, 25), new Date(2026, 11, 22, 21, 30))).toEqual({ d: 2, h: 2, m: 30 })
    expect(timeLeft(new Date(2026, 11, 25), new Date(2026, 11, 26))).toEqual({ d: 0, h: 0, m: 0 })
  })
})
