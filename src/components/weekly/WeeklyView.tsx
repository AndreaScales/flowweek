import { useMemo } from 'react'
import { DAYS_OF_WEEK, type DayOfWeek } from '@/lib/constants'
import { useTaskStore } from '@/stores/taskStore'
import { usePreferencesStore } from '@/stores/preferencesStore'
import { formatTimeDisplay, minutesToTime } from '@/lib/timeUtils'
import { DayColumn } from './DayColumn'

interface WeeklyViewProps {
  onDayClick: (day: DayOfWeek) => void
  onTaskClick: (taskId: string) => void
  onAddTask: () => void
  onOpenSettings?: () => void
}

const HOUR_HEIGHT = 60

export function WeeklyView({ onDayClick, onTaskClick, onAddTask, onOpenSettings }: WeeklyViewProps) {
  const tasks = useTaskStore((s) => s.tasks)
  const userName = usePreferencesStore((s) => s.userName)
  const fixedCommitments = usePreferencesStore((s) => s.fixedCommitments)

  // Determine the time range to display
  const { startHour, endHour } = useMemo(() => {
    let earliest = 8 // default 8 AM
    let latest = 18   // default 6 PM

    // Check scheduled tasks
    for (const task of tasks) {
      if (task.scheduledTime) {
        const [h] = task.scheduledTime.split(':').map(Number)
        earliest = Math.min(earliest, h)
        latest = Math.max(latest, h + 4) // rough end
      }
    }

    // Check commitments
    for (const c of fixedCommitments) {
      const [sh] = c.startTime.split(':').map(Number)
      const [eh] = c.endTime.split(':').map(Number)
      earliest = Math.min(earliest, sh)
      latest = Math.max(latest, eh)
    }

    return {
      startHour: Math.max(earliest - 1, 0),
      endHour: Math.min(latest + 1, 24),
    }
  }, [tasks, fixedCommitments])

  // Get today's day of week
  const todayIndex = new Date().getDay()
  // Convert: JS Sunday=0 → our mon=0 system
  const todayDow: DayOfWeek | null =
    todayIndex === 0 ? 'sun' : DAYS_OF_WEEK[todayIndex - 1]

  // Group tasks by day
  const tasksByDay = useMemo(() => {
    const grouped: Record<string, typeof tasks> = {}
    for (const day of DAYS_OF_WEEK) {
      grouped[day] = tasks.filter((t) => t.scheduledDay === day)
    }
    return grouped
  }, [tasks])

  const totalHours = endHour - startHour

  return (
    <div className="flex flex-col h-svh">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b">
        <h1 className="text-lg font-bold text-foreground">{userName}'s Week</h1>
        <div className="flex items-center gap-2">
          {onOpenSettings && (
            <button
              onClick={onOpenSettings}
              className="w-8 h-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center hover:bg-secondary/80 transition-colors"
              title="Settings"
            >
              ⚙
            </button>
          )}
          <button
            onClick={onAddTask}
            className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg font-bold hover:opacity-90 transition-opacity"
          >
            +
          </button>
        </div>
      </div>

      {/* Calendar grid */}
      <div className="flex-1 overflow-auto">
        <div className="flex min-w-[700px]">
          {/* Time labels column */}
          <div className="w-14 flex-shrink-0">
            <div className="py-2 text-xs border-b bg-background sticky top-0 z-10">&nbsp;</div>
            <div className="relative" style={{ height: `${totalHours * HOUR_HEIGHT}px` }}>
              {Array.from({ length: totalHours }, (_, i) => (
                <div
                  key={i}
                  className="absolute w-full text-right pr-2 text-[10px] text-muted-foreground"
                  style={{ top: `${i * HOUR_HEIGHT}px` }}
                >
                  {formatTimeDisplay(minutesToTime((startHour + i) * 60))}
                </div>
              ))}
            </div>
          </div>

          {/* Day columns */}
          {DAYS_OF_WEEK.map((day) => (
            <DayColumn
              key={day}
              day={day}
              tasks={tasksByDay[day] || []}
              commitments={fixedCommitments}
              isToday={day === todayDow}
              startHour={startHour}
              endHour={endHour}
              onDayClick={() => onDayClick(day)}
              onTaskClick={onTaskClick}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
