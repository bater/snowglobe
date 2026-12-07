/** "Don't open until Christmas": a ritual, not security (the scene is in the link either way). */
export type OpenOn = 'eve' | 'day'

const unlockDate = (openOn: OpenOn, year: number) => new Date(year, 11, openOn === 'eve' ? 24 : 25)

/** The Christmas a gift made `now` is for: this year's, or next year's once Christmas Day has passed. */
export function giftYear(now: Date): number {
  return now >= new Date(now.getFullYear(), 11, 26) ? now.getFullYear() + 1 : now.getFullYear()
}

/**
 * When the gift unlocks, in the recipient's local time, or null if it can be opened now.
 * Links carry the year they were made for; links without one (none were shipped) fall back to
 * "this December only", so a lock can never come back in a later year.
 */
export function unlockAt(openOn: OpenOn | undefined, now: Date, year?: number): Date | null {
  if (!openOn) return null
  if (year !== undefined) {
    const at = unlockDate(openOn, year)
    return now < at ? at : null
  }
  const at = unlockDate(openOn, now.getFullYear())
  return now.getMonth() === 11 && now < at ? at : null
}

/** Whole days / hours / minutes left until `at` (rounded up to the next minute). */
export function timeLeft(at: Date, now: Date): { d: number; h: number; m: number } {
  const mins = Math.max(0, Math.ceil((at.getTime() - now.getTime()) / 60000))
  return { d: Math.floor(mins / 1440), h: Math.floor((mins % 1440) / 60), m: mins % 60 }
}
