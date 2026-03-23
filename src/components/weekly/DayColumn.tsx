import { DAY_SHORT_LABELS, type DayOfWeek } from '@/lib/constants'
import { timeToMinutes, estimateDuration } from '@/lib/timeUtils'
import type { Task } from '@/stores/taskStore'
import type { FixedCommitment } from '@/stores/preferencesStore'
import { TaskCard } from './TaskCard'

interface DayColumnProps {
  day: DayOfWeek
  tasks: Task[]
  commitments: FixedCommitment[]
  isToday: boolean
  startHour: number
  endHour: number
  onDayClick: () => void
  onTaskClick: (taskId: string) => void
}

const HOUR_HEIGHT = 60 // pixels per hour

export function DayColumn({
  day,
  tasks,
  commitments,
  isToday,
  startHour,
  endHour,
  onDayClick,
  onTaskClick,
}: DayColumnProps) {
  const dayCommitments = commitments.filter((c) => c.days.includes(day))
  const totalHours = endHour - startHour
  const startMinutes = startHour * 60

  const getTopOffset = (minutes: number) => {
    return ((minutes - startMinutes) / 60) * HOUR_HEIGHT
  }

  const getHeight = (durationMinutes: number) => {
    return (durationMinutes / 60) * HOUR_HEIGHT
  }

  return (
    <div className="flex-1 min-w-0">
      {/* Day header */}
      <button
        onClick={onDayClick}
        className={`w-full text-center py-2 text-xs font-medium border-b sticky top-0 z-10 transition-colors hover:bg-accent/50 ${
          isToday
            ? 'bg-primary/10 text-primary border-b-primary/30'
            : 'bg-background text-muted-foreground'
        }`}
      >
        {DAY_SHORT_LABELS[day]}
      </button>

      {/* Time grid */}
      <div
        className="relative border-r"
        style={{ height: `${totalHours * HOUR_HEIGHT}px` }}
      >
        {/* Hour lines */}
        {Array.from({ length: totalHours }, (_, i) => (
          <div
            key={i}
            className="absolute w-full border-b border-dashed border-border/50"
            style={{ top: `${i * HOUR_HEIGHT}px`, height: `${HOUR_HEIGHT}px` }}
          />
        ))}

        {/* Fixed commitments */}
        {dayCommitments.map((commitment) => {
          const commitStart = timeToMinutes(commitment.startTime)
          const commitEnd = timeToMinutes(commitment.endTime)
          return (
            <div
              key={commitment.id}
              className="absolute left-0 right-0 mx-0.5 rounded-sm bg-muted/80 flex items-center justify-center overflow-hidden"
              style={{
                top: `${getTopOffset(commitStart)}px`,
                height: `${getHeight(commitEnd - commitStart)}px`,
              }}
            >
              <span className="text-[10px] text-muted-foreground truncate px-1">
                {commitment.label}
              </span>
            </div>
          )
        })}

        {/* Scheduled tasks */}
        {tasks.map((task) => {
          if (!task.scheduledTime) return null
          const taskStart = timeToMinutes(task.scheduledTime)
          const duration = estimateDuration(task.timeEstimate)
          return (
            <div
              key={task.id}
              className="absolute left-0 right-0 mx-0.5"
              style={{
                top: `${getTopOffset(taskStart)}px`,
                height: `${getHeight(duration)}px`,
              }}
            >
              <TaskCard task={task} onClick={() => onTaskClick(task.id)} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
