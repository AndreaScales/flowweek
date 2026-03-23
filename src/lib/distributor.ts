import { DAYS_OF_WEEK, type DayOfWeek } from './constants'
import type { Task } from '@/stores/taskStore'
import type { Preferences } from '@/stores/preferencesStore'
import {
  getAvailableWindows,
  findSlot,
  estimateDuration,
  minutesToTime,
} from './timeUtils'

interface ScheduleEntry {
  taskId: string
  day: DayOfWeek
  time: string // "HH:MM"
}

interface DayState {
  taskCount: number
  categories: Set<string>
  hasDeepWork: boolean
  occupiedSlots: Array<{ start: number; end: number }>
}

/** Score how well a task fits on a given day */
function scoreDay(
  task: Task,
  day: DayOfWeek,
  preferences: Preferences,
  dayState: DayState
): number {
  let score = 0

  // Category-day match: boost if this day is mapped to the task's category
  if (preferences.categoryDayMap[task.category]?.includes(day)) {
    score += 3
  }

  // Deadline proximity
  if (task.deadline) {
    const deadlineDate = new Date(task.deadline)
    const dayIndex = DAYS_OF_WEEK.indexOf(day)
    const today = new Date()
    const startOfWeek = new Date(today)
    startOfWeek.setDate(today.getDate() - today.getDay() + 1) // Monday
    const dayDate = new Date(startOfWeek)
    dayDate.setDate(startOfWeek.getDate() + dayIndex)

    const daysUntilDeadline = Math.floor(
      (deadlineDate.getTime() - dayDate.getTime()) / (1000 * 60 * 60 * 24)
    )

    if (daysUntilDeadline < 0) {
      score -= 100 // Past deadline — exclude
    } else if (daysUntilDeadline === 0) {
      score += 5 // Due today — high priority
    } else if (daysUntilDeadline <= 2) {
      score += 2 // Due soon
    }
  }

  // Draining day penalty
  if (preferences.drainingDays.includes(day)) {
    if (task.timeEstimate === 'deep') {
      score -= 3 // Don't put deep work on draining days
    } else if (task.timeEstimate === 'quick') {
      score += 1 // Light tasks are good for draining days
    }
  }

  // Lightest day penalty
  if (preferences.lightestDays.includes(day)) {
    score -= 2
  }

  // Busy day penalty
  if (preferences.busyDays.includes(day)) {
    score -= 1
  }

  // Daily task count cap
  if (dayState.taskCount >= 4) {
    score -= 5
  }

  // Category balance — encourage one per category per day
  if (dayState.categories.has(task.category)) {
    score -= 2
  }

  // Deep work stacking penalty
  if (task.timeEstimate === 'deep' && dayState.hasDeepWork) {
    score -= 3
  }

  return score
}

/** Main distribution function — takes tasks and preferences, returns a schedule */
export function distribute(
  tasks: Task[],
  preferences: Preferences,
  daysToSchedule: DayOfWeek[] = [...DAYS_OF_WEEK]
): ScheduleEntry[] {
  const schedule: ScheduleEntry[] = []

  // Initialize day states
  const dayStates: Record<string, DayState> = {}
  for (const day of daysToSchedule) {
    dayStates[day] = {
      taskCount: 0,
      categories: new Set(),
      hasDeepWork: false,
      occupiedSlots: [],
    }
  }

  // Only schedule incomplete tasks without a manual placement
  const tasksToSchedule = tasks.filter(
    (t) => t.status === 'incomplete' && !t.manuallyPlaced
  )

  // Separate deadline tasks from non-deadline tasks
  const deadlineTasks = tasksToSchedule
    .filter((t) => t.deadline)
    .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime())

  const nonDeadlineTasks = tasksToSchedule
    .filter((t) => !t.deadline)
    .sort((a, b) => estimateDuration(b.timeEstimate) - estimateDuration(a.timeEstimate)) // Deep work first

  const preferLate = preferences.chronotype === 'night'

  // Place deadline tasks first
  for (const task of deadlineTasks) {
    const placed = placeTask(task, daysToSchedule, preferences, dayStates, preferLate)
    if (placed) schedule.push(placed)
  }

  // Place remaining tasks
  for (const task of nonDeadlineTasks) {
    const placed = placeTask(task, daysToSchedule, preferences, dayStates, preferLate)
    if (placed) schedule.push(placed)
  }

  return schedule
}

function placeTask(
  task: Task,
  days: DayOfWeek[],
  preferences: Preferences,
  dayStates: Record<string, DayState>,
  preferLate: boolean
): ScheduleEntry | null {
  // Score each day
  const scoredDays = days
    .map((day) => ({
      day,
      score: scoreDay(task, day, preferences, dayStates[day]),
    }))
    .sort((a, b) => b.score - a.score) // Highest score first

  const duration = estimateDuration(task.timeEstimate)

  // Try each day in score order
  for (const { day } of scoredDays) {
    const windows = getAvailableWindows(day, preferences.fixedCommitments)
    const slotStart = findSlot(windows, duration, dayStates[day].occupiedSlots, preferLate)

    if (slotStart !== null) {
      // Place the task
      const entry: ScheduleEntry = {
        taskId: task.id,
        day,
        time: minutesToTime(slotStart),
      }

      // Update day state
      dayStates[day].taskCount++
      dayStates[day].categories.add(task.category)
      if (task.timeEstimate === 'deep') {
        dayStates[day].hasDeepWork = true
      }
      dayStates[day].occupiedSlots.push({
        start: slotStart,
        end: slotStart + duration,
      })

      return entry
    }
  }

  return null // Couldn't fit this task
}
