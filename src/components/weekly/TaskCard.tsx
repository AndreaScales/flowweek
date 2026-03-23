import { CATEGORY_COLORS } from '@/lib/constants'
import { formatTimeDisplay } from '@/lib/timeUtils'
import { estimateDuration, minutesToTime } from '@/lib/timeUtils'
import type { Task } from '@/stores/taskStore'

interface TaskCardProps {
  task: Task
  onClick?: () => void
}

export function TaskCard({ task, onClick }: TaskCardProps) {
  const startTime = task.scheduledTime ? formatTimeDisplay(task.scheduledTime) : ''
  const endMinutes = task.scheduledTime
    ? parseInt(task.scheduledTime.split(':')[0]) * 60 +
      parseInt(task.scheduledTime.split(':')[1]) +
      estimateDuration(task.timeEstimate)
    : 0
  const endTime = endMinutes ? formatTimeDisplay(minutesToTime(endMinutes)) : ''

  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-md px-2 py-1 text-xs transition-colors hover:opacity-90 ${
        task.status === 'complete' ? 'opacity-50' : ''
      }`}
      style={{
        backgroundColor: `${CATEGORY_COLORS[task.category]}20`,
        borderLeft: `3px solid ${CATEGORY_COLORS[task.category]}`,
      }}
    >
      <p
        className={`font-medium truncate text-foreground ${
          task.status === 'complete' ? 'line-through' : ''
        }`}
      >
        {task.title}
      </p>
      <p className="text-muted-foreground" style={{ fontSize: '10px' }}>
        {startTime} – {endTime}
      </p>
    </button>
  )
}
