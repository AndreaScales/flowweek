import { DAYS_OF_WEEK, type DayOfWeek } from './constants'
import type { Task } from '@/stores/taskStore'
import type { Preferences } from '@/stores/preferencesStore'
import { distribute } from './distributor'

interface RedistributeResult {
  schedule: Array<{ taskId: string; day: DayOfWeek; time: string }>
  unplacedTasks: Task[]
}

/** Redistribute incomplete, non-manually-placed tasks from today onward */
export function redistribute(
  allTasks: Task[],
  preferences: Preferences,
  fromDay?: DayOfWeek
): RedistributeResult {
  // Determine remaining days (from the given day onward)
  const startIndex = fromDay ? DAYS_OF_WEEK.indexOf(fromDay) : 0
  const remainingDays = DAYS_OF_WEEK.slice(startIndex)

  // Collect tasks that need rescheduling
  const tasksToReschedule = allTasks.filter(
    (t) => t.status === 'incomplete' && !t.manuallyPlaced
  )

  // Run the distributor on remaining days
  const schedule = distribute(
    tasksToReschedule,
    preferences,
    [...remainingDays]
  )

  // Find tasks that couldn't be placed
  const placedIds = new Set(schedule.map((s) => s.taskId))
  const unplacedTasks = tasksToReschedule.filter((t) => !placedIds.has(t.id))

  return { schedule, unplacedTasks }
}
