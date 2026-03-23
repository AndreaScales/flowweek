import { Button } from '@/components/ui/button'
import { useTaskStore } from '@/stores/taskStore'
import { CATEGORY_COLORS, CATEGORY_LABELS, TIME_ESTIMATE_LABELS } from '@/lib/constants'
import { formatTimeDisplay, estimateDuration, minutesToTime } from '@/lib/timeUtils'
import { FocusTimer } from './FocusTimer'
import { SubtaskList } from './SubtaskList'

interface TaskDetailProps {
  taskId: string
  onClose: () => void
}

export function TaskDetail({ taskId, onClose }: TaskDetailProps) {
  const task = useTaskStore((s) => s.tasks.find((t) => t.id === taskId))
  const completeTask = useTaskStore((s) => s.completeTask)

  if (!task) return null

  const startTime = task.scheduledTime ? formatTimeDisplay(task.scheduledTime) : ''
  const endMinutes = task.scheduledTime
    ? parseInt(task.scheduledTime.split(':')[0]) * 60 +
      parseInt(task.scheduledTime.split(':')[1]) +
      estimateDuration(task.timeEstimate)
    : 0
  const endTime = endMinutes ? formatTimeDisplay(minutesToTime(endMinutes)) : ''

  const handleComplete = () => {
    completeTask(taskId)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative w-full max-w-lg bg-card rounded-t-xl border-t border-x p-6 space-y-6 max-h-[85vh] overflow-auto">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h2
              className={`text-lg font-bold text-foreground ${
                task.status === 'complete' ? 'line-through opacity-50' : ''
              }`}
            >
              {task.title}
            </h2>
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
              {startTime && (
                <span className="text-xs text-muted-foreground">
                  {startTime} – {endTime}
                </span>
              )}
            </div>
            {task.deadline && (
              <p className="text-xs text-muted-foreground mt-1">
                Due: {task.deadline}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground text-lg ml-4"
          >
            ✕
          </button>
        </div>

        {/* Focus Timer */}
        {task.status !== 'complete' && (
          <div className="py-2 border-y">
            <FocusTimer task={task} onComplete={handleComplete} />
          </div>
        )}

        {/* Subtasks */}
        <SubtaskList task={task} />

        {/* Actions */}
        {task.status !== 'complete' && (
          <Button onClick={handleComplete} className="w-full">
            Mark Complete
          </Button>
        )}
      </div>
    </div>
  )
}
