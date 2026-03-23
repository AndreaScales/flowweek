import type { DayOfWeek } from './constants'
import { TIME_ESTIMATE_MINUTES, type TimeEstimate } from './constants'
import type { FixedCommitment } from '@/stores/preferencesStore'

export interface TimeWindow {
  start: number // minutes from midnight (e.g., 540 = 9:00 AM)
  end: number
}

/** Convert "HH:MM" string to minutes from midnight */
export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

/** Convert minutes from midnight to "HH:MM" string */
export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
}

/** Get duration in minutes for a time estimate */
export function estimateDuration(estimate: TimeEstimate): number {
  return TIME_ESTIMATE_MINUTES[estimate]
}

/** Calculate open time windows for a given day by subtracting fixed commitments */
export function getAvailableWindows(
  day: DayOfWeek,
  commitments: FixedCommitment[],
  dayStart: number = 360, // 6:00 AM
  dayEnd: number = 1380   // 11:00 PM
): TimeWindow[] {
  // Get commitments that apply to this day
  const dayCommitments = commitments
    .filter((c) => c.days.includes(day))
    .map((c) => ({
      start: timeToMinutes(c.startTime),
      end: timeToMinutes(c.endTime),
    }))
    .sort((a, b) => a.start - b.start)

  const windows: TimeWindow[] = []
  let cursor = dayStart

  for (const commitment of dayCommitments) {
    if (commitment.start > cursor) {
      windows.push({ start: cursor, end: commitment.start })
    }
    cursor = Math.max(cursor, commitment.end)
  }

  if (cursor < dayEnd) {
    windows.push({ start: cursor, end: dayEnd })
  }

  return windows
}

/** Find the first available slot in windows that fits the given duration */
export function findSlot(
  windows: TimeWindow[],
  durationMinutes: number,
  occupiedSlots: Array<{ start: number; end: number }>,
  preferLate: boolean = false
): number | null {
  // Build list of candidate slots
  const candidates: number[] = []

  for (const window of windows) {
    let slotStart = window.start

    while (slotStart + durationMinutes <= window.end) {
      const slotEnd = slotStart + durationMinutes
      const overlaps = occupiedSlots.some(
        (occ) => slotStart < occ.end && slotEnd > occ.start
      )

      if (!overlaps) {
        candidates.push(slotStart)
      }

      slotStart += 30 // Try every 30 minutes
    }
  }

  if (candidates.length === 0) return null
  return preferLate ? candidates[candidates.length - 1] : candidates[0]
}

/** Format time for display (e.g., "9:00 AM") */
export function formatTimeDisplay(time: string): string {
  const [h, m] = time.split(':')
  const hour = parseInt(h)
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const display = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour
  return `${display}:${m} ${ampm}`
}
