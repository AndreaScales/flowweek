import { CATEGORY_COLORS, CATEGORY_LABELS, TIME_ESTIMATE_LABELS, DAYS_OF_WEEK, DAY_SHORT_LABELS, type DayOfWeek } from '@/lib/constants'
import { formatTimeDisplay, estimateDuration, minutesToTime } from '@/lib/timeUtils'
import type { Task } from '@/stores/taskStore'

interface DailyTaskCardProps {
  task: Task
  onToggleComplete: () => void
  onClick: () => void
  onMove?: (day: DayOfWeek) => void
}

export function DailyTaskCard({ task, onToggleComplete, onClick, onMove }: DailyTaskCardProps) {
  const startTime = task.scheduledTime ? formatTimeDisplay(task.scheduledTime) : ''
  const endMinutes = task.scheduledTime
    ? parseInt(task.scheduledTime.split(':')[0]) * 60 +
      parseInt(task.scheduledTime.split(':')[1]) +
      estimateDuration(task.timeEstimate)
    : 0
  const endTime = endMinutes ? formatTimeDisplay(minutesToTime(endMinutes)) : ''

  const completedSubtasks = task.subtasks.filter((s) => s.status === 'complete').length
  const totalSubtasks = task.subtasks.length

  return (
    <div
      className={`rounded-lg border bg-card p-4 transition-opacity ${
        task.status === 'complete' ? 'opacity-50' : ''
      }`}
      style={{ borderLeft: `4px solid ${CATEGORY_COLORS[task.category]}` }}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <button
          onClick={(e) => {
            e.stopPropagation()
            onToggleComplete()
          }}
          className={`mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
            task.status === 'complete'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-muted-foreground hover:border-primary'
          }`}
        >
          {task.status === 'complete' && (
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2.5 6L5 8.5L9.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </button>

        {/* Content — tappable for detail */}
        <button onClick={onClick} className="flex-1 text-left min-w-0">
          <p
            className={`font-medium text-foreground ${
              task.status === 'complete' ? 'line-through' : ''
            }`}
          >
            {task.title}
          </p>

          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span
              className="text-xs px-2 py-0.5 rounded-full text-white"
              style={{ backgroundColor: CATEGORY_COLORS[task.category] }}
            >
              {CATEGORY_LABELS[task.category]}
            </span>
            <span className="text-xs text-muted-foreground">
              {TIME_ESTIMATE_LABELS[task.timeEstimate]}
            </span>
          </div>

          <p className="text-xs text-muted-foreground mt-1">
            {startTime} – {endTime}
          </p>

          {totalSubtasks > 0 && (
            <p className="text-xs text-muted-foreground mt-1">
              {completedSubtasks}/{totalSubtasks} subtasks done
            </p>
          )}
        </button>

        {/* Move to dropdown */}
        {onMove && task.status !== 'complete' && (
          <select
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => {
              if (e.target.value) {
                onMove(e.target.value as DayOfWeek)
                e.target.value = ''
              }
            }}
            defaultValue=""
            className="text-xs h-7 rounded border bg-background px-1 text-muted-foreground flex-shrink-0"
          >
            <option value="" disabled>Move</option>
            {DAYS_OF_WEEK.filter((d) => d !== task.scheduledDay).map((d) => (
              <option key={d} value={d}>{DAY_SHORT_LABELS[d]}</option>
            ))}
          </select>
        )}
      </div>
    </div>
  )
}
