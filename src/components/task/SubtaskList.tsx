import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { useTaskStore } from '@/stores/taskStore'
import type { Task } from '@/stores/taskStore'

interface SubtaskListProps {
  task: Task
}

export function SubtaskList({ task }: SubtaskListProps) {
  const [newTitle, setNewTitle] = useState('')
  const addSubtask = useTaskStore((s) => s.addSubtask)
  const toggleSubtask = useTaskStore((s) => s.toggleSubtask)

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    addSubtask(task.id, newTitle.trim())
    setNewTitle('')
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-foreground">
        Subtasks
        {task.subtasks.length > 0 && (
          <span className="text-muted-foreground font-normal">
            {' '}
            ({task.subtasks.filter((s) => s.status === 'complete').length}/{task.subtasks.length})
          </span>
        )}
      </p>

      {task.subtasks.length > 0 && (
        <div className="space-y-1">
          {task.subtasks.map((subtask) => (
            <button
              key={subtask.id}
              onClick={() => toggleSubtask(task.id, subtask.id)}
              className="flex items-center gap-2 w-full text-left py-1 px-2 rounded hover:bg-accent/50 transition-colors"
            >
              <div
                className={`w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition-colors ${
                  subtask.status === 'complete'
                    ? 'bg-primary border-primary text-primary-foreground'
                    : 'border-muted-foreground'
                }`}
              >
                {subtask.status === 'complete' && (
                  <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                    <path d="M2.5 6L5 8.5L9.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
              <span
                className={`text-sm ${
                  subtask.status === 'complete'
                    ? 'line-through text-muted-foreground'
                    : 'text-foreground'
                }`}
              >
                {subtask.title}
              </span>
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleAdd} className="flex gap-2">
        <Input
          placeholder="Add a subtask..."
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="text-sm h-8"
        />
      </form>
    </div>
  )
}
