import { addDaysKey } from '../progression/streaks'
import { GRADUATED_BOX, type MissItem } from '../progression/migrations'

export { GRADUATED_BOX }


/** Leitner box intervals in days; index+1 = box number. */
export const BOX_INTERVALS = [1, 2, 5, 12, 30] as const

/** Reschedule a miss after a graded review attempt. Pure. */
export function scheduleReview(miss: MissItem, correct: boolean, todayKey: string): MissItem {
  if (!correct) {
    return { ...miss, box: 1, due: addDaysKey(todayKey, BOX_INTERVALS[0]) }
  }
  const next = (miss.box ?? 1) + 1
  if (next > BOX_INTERVALS.length || miss.box === GRADUATED_BOX) {
    return { ...miss, box: GRADUATED_BOX, due: addDaysKey(todayKey, BOX_INTERVALS[BOX_INTERVALS.length - 1]) }
  }
  return { ...miss, box: next, due: addDaysKey(todayKey, BOX_INTERVALS[next - 1]) }
}

/** A card counts against today's queue when its due day has arrived. */
export function isDue(miss: MissItem, todayKey: string): boolean {
  return miss.due <= todayKey
}
