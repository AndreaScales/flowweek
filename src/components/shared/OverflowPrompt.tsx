import { Button } from '@/components/ui/button'
import { useTaskStore, type Task } from '@/stores/taskStore'
import { CATEGORY_COLORS, CATEGORY_LABELS, TIME_ESTIMATE_LABELS } from '@/lib/constants'

interface OverflowPromptProps {
  unplacedTasks: Task[]
  onClose: () => void
}

export function OverflowPrompt({ unplacedTasks, onClose }: OverflowPromptProps) {
  const removeTask = useTaskStore((s) => s.removeTask)
  const updateTask = useTaskStore((s) => s.updateTask)

  if (unplacedTasks.length === 0) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-md bg-card rounded-xl border p-6 space-y-4">
        <h2 className="text-lg font-bold text-foreground">Not enough time this week</h2>
        <p className="text-sm text-muted-foreground">
          These tasks couldn't fit into your schedule. What would you like to do with them?
        </p>

        <div className="space-y-3">
          {unplacedTasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center gap-3 p-3 rounded-lg border"
              style={{ borderLeft: `4px solid ${CATEGORY_COLORS[task.category]}` }}
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {task.title}
                </p>
                <p className="text-xs text-muted-foreground">
                  {CATEGORY_LABELS[task.category]} · {TIME_ESTIMATE_LABELS[task.timeEstimate]}
                </p>
              </div>
              <div className="flex gap-1 flex-shrink-0">
                {task.timeEstimate !== 'quick' && (
                  <button
                    onClick={() =>
                      updateTask(task.id, {
                        timeEstimate: task.timeEstimate === 'deep' ? 'medium' : 'quick',
                      })
                    }
                    className="text-xs px-2 py-1 rounded bg-secondary text-secondary-foreground hover:bg-secondary/80"
                    title="Make smaller"
                  >
                    Shrink
                  </button>
                )}
                <button
                  onClick={() => removeTask(task.id)}
                  className="text-xs px-2 py-1 rounded bg-destructive/10 text-destructive hover:bg-destructive/20"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <Button onClick={onClose} className="w-full">
          Done
        </Button>
      </div>
    </div>
  )
}
