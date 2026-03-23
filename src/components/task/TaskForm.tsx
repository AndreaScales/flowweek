import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useTaskStore } from '@/stores/taskStore'
import {
  CATEGORIES,
  CATEGORY_LABELS,
  CATEGORY_COLORS,
  TIME_ESTIMATES,
  TIME_ESTIMATE_LABELS,
  type Category,
  type TimeEstimate,
} from '@/lib/constants'

export function TaskForm() {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<Category>('school')
  const [timeEstimate, setTimeEstimate] = useState<TimeEstimate>('medium')
  const [deadline, setDeadline] = useState('')
  const addTask = useTaskStore((s) => s.addTask)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    addTask({
      title: title.trim(),
      category,
      timeEstimate,
      deadline: deadline || null,
    })

    setTitle('')
    setDeadline('')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="task-title">Task</Label>
        <Input
          id="task-title"
          placeholder="What do you need to get done?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
        />
      </div>

      <div className="space-y-2">
        <Label>Category</Label>
        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-1.5 ${
                category === cat
                  ? 'text-white'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              }`}
              style={
                category === cat
                  ? { backgroundColor: CATEGORY_COLORS[cat] }
                  : undefined
              }
            >
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: CATEGORY_COLORS[cat] }}
              />
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>How long will this take?</Label>
        <div className="flex gap-2 flex-wrap">
          {TIME_ESTIMATES.map((est) => (
            <button
              key={est}
              type="button"
              onClick={() => setTimeEstimate(est)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                timeEstimate === est
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              }`}
            >
              {TIME_ESTIMATE_LABELS[est]}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="deadline">Deadline (optional)</Label>
        <Input
          id="deadline"
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
        />
      </div>

      <Button type="submit" disabled={!title.trim()} className="w-full">
        Add Task
      </Button>
    </form>
  )
}
