import { Button } from '@/components/ui/button'
import { useTaskStore } from '@/stores/taskStore'
import { usePreferencesStore } from '@/stores/preferencesStore'
import { CATEGORY_COLORS, CATEGORY_LABELS, TIME_ESTIMATE_LABELS } from '@/lib/constants'
import { distribute } from '@/lib/distributor'
import { TaskForm } from './TaskForm'

interface TaskInputScreenProps {
  onPlanWeek: () => void
}

export function TaskInputScreen({ onPlanWeek }: TaskInputScreenProps) {
  const tasks = useTaskStore((s) => s.tasks)
  const setSchedule = useTaskStore((s) => s.setSchedule)
  const removeTask = useTaskStore((s) => s.removeTask)
  const preferences = usePreferencesStore()
  const userName = preferences.userName

  const handlePlanWeek = () => {
    const schedule = distribute(tasks, preferences)
    console.log('Distribution result:', schedule)
    setSchedule(schedule)
    onPlanWeek()
  }

  return (
    <div className="min-h-svh flex flex-col">
      <div className="p-4 border-b">
        <h1 className="text-xl font-bold text-foreground">Hey {userName}, what's on your plate?</h1>
      </div>

      <div className="flex-1 overflow-auto p-4 max-w-lg mx-auto w-full space-y-6">
        <TaskForm />

        {tasks.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              What's on your plate this week? Add your tasks and I'll figure out when to do them.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">{tasks.length} task{tasks.length !== 1 ? 's' : ''} added</p>
            {tasks.filter((t) => !t.scheduledDay).map((task) => (
              <div
                key={task.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-card border"
              >
                <div
                  className="w-1 h-10 rounded-full flex-shrink-0"
                  style={{ backgroundColor: CATEGORY_COLORS[task.category] }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {task.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {CATEGORY_LABELS[task.category]} · {TIME_ESTIMATE_LABELS[task.timeEstimate]}
                    {task.deadline && ` · Due ${task.deadline}`}
                  </p>
                </div>
                <button
                  onClick={() => removeTask(task.id)}
                  className="text-muted-foreground hover:text-destructive text-sm flex-shrink-0"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {tasks.length > 0 && (
        <div className="p-4 border-t">
          <Button onClick={handlePlanWeek} className="w-full" size="lg">
            Plan My Week
          </Button>
        </div>
      )}
    </div>
  )
}
