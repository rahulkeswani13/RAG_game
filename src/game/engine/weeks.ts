/**
 * ISO-8601 week key ("YYYY-Www", Monday-start) computed on LOCAL date parts,
 * mirroring dayKey() in progression/streaks. Locale-independent.
 *
 * Standard algorithm: shift to the week's Thursday — ISO weeks belong to the
 * year containing that Thursday — then count how many Thursdays have passed
 * since the year's first Thursday (W01 is the week holding Jan 4 / first Thu).
 */
function isoWeek(date: Date): { year: number; week: number } {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const dayNum = (d.getDay() + 6) % 7 + 1 // Mon=1..Sun=7
  d.setDate(d.getDate() - dayNum + 4) // move to this week's Thursday
  const year = d.getFullYear()

  const jan4 = new Date(year, 0, 4)
  const jan4Day = (jan4.getDay() + 6) % 7 + 1
  const firstThursday = new Date(year, 0, 4 - (jan4Day - 4)) // Thursday of W01
  const week = Math.round((d.getTime() - firstThursday.getTime()) / (7 * 86_400_000)) + 1
  return { year, week }
}

export function weekKey(date: Date): string {
  const { year, week } = isoWeek(date)
  return `${year}-W${String(week).padStart(2, '0')}`
}
