import { useMemo, useState, useCallback } from 'react'
import { DAYS_OF_WEEK, DAY_LABELS, type DayOfWeek } from '@/lib/constants'
import { useTaskStore } from '@/stores/taskStore'
import { usePreferencesStore } from '@/stores/preferencesStore'
import { redistribute } from '@/lib/redistributor'
import { DailyTaskCard } from './DailyTaskCard'
import { OverflowPrompt } from '@/components/shared/OverflowPrompt'
import type { Task } from '@/stores/taskStore'

interface DailyViewProps {
  day: DayOfWeek
  onBack: () => void
  onDayChange: (day: DayOfWeek) => void
  onTaskClick: (taskId: string) => void
}

export function DailyView({ day, onBack, onDayChange, onTaskClick }: DailyViewProps) {
  const tasks = useTaskStore((s) => s.tasks)
  const completeTask = useTaskStore((s) => s.completeTask)
  const uncompleteTask = useTaskStore((s) => s.uncompleteTask)
  const moveTask = useTaskStore((s) => s.moveTask)
  const setSchedule = useTaskStore((s) => s.setSchedule)
  const preferences = usePreferencesStore()
  const userName = preferences.userName

  const [overflowTasks, setOverflowTasks] = useState<Task[]>([])

  const dayTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.scheduledDay === day)
        .sort((a, b) => {
          if (!a.scheduledTime || !b.scheduledTime) return 0
          return a.scheduledTime.localeCompare(b.scheduledTime)
        }),
    [tasks, day]
  )

  const dayIndex = DAYS_OF_WEEK.indexOf(day)
  const prevDay = dayIndex > 0 ? DAYS_OF_WEEK[dayIndex - 1] : null
  const nextDay = dayIndex < DAYS_OF_WEEK.length - 1 ? DAYS_OF_WEEK[dayIndex + 1] : null
  const incompleteTasks = dayTasks.filter((t) => t.status === 'incomplete').length

  const runRedistribution = useCallback(() => {
    // Get fresh state after the action
    const currentTasks = useTaskStore.getState().tasks
    const result = redistribute(currentTasks, preferences)
    setSchedule(result.schedule)
    if (result.unplacedTasks.length > 0) {
      setOverflowTasks(result.unplacedTasks)
    }
  }, [preferences, setSchedule])

  const toggleComplete = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId)
    if (!task) return
    if (task.status === 'complete') {
      uncompleteTask(taskId)
    } else {
      completeTask(taskId)
      // Trigger redistribution after completing
      setTimeout(runRedistribution, 100)
    }
  }

  const handleMove = (taskId: string, targetDay: DayOfWeek) => {
    moveTask(taskId, targetDay, '09:00')
    // Trigger redistribution of non-manually-placed tasks
    setTimeout(runRedistribution, 100)
  }

  return (
    <div className="min-h-svh flex flex-col">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Week
          </button>
          <div className="flex items-center gap-4">
            {prevDay && (
              <button
                onClick={() => onDayChange(prevDay)}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                ‹
              </button>
            )}
            <h1 className="text-lg font-bold text-foreground">{DAY_LABELS[day]}</h1>
            {nextDay && (
              <button
                onClick={() => onDayChange(nextDay)}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                ›
              </button>
            )}
          </div>
          <div className="w-12" />
        </div>
        {incompleteTasks > 0 ? (
          <p className="text-sm text-muted-foreground text-center mt-1">
            {incompleteTasks} task{incompleteTasks !== 1 ? 's' : ''} today — you've got this, {userName}!
          </p>
        ) : (
          <p className="text-sm text-muted-foreground text-center mt-1">
            All done for today!
          </p>
        )}
      </div>

      {/* Task cards */}
      <div className="flex-1 overflow-auto p-4 max-w-lg mx-auto w-full">
        {dayTasks.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              Nothing scheduled — enjoy the free time.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {dayTasks.map((task) => (
              <DailyTaskCard
                key={task.id}
                task={task}
                onToggleComplete={() => toggleComplete(task.id)}
                onClick={() => onTaskClick(task.id)}
                onMove={(targetDay) => handleMove(task.id, targetDay)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Overflow prompt */}
      {overflowTasks.length > 0 && (
        <OverflowPrompt
          unplacedTasks={overflowTasks}
          onClose={() => {
            setOverflowTasks([])
            runRedistribution()
          }}
        />
      )}
    </div>
  )
}
