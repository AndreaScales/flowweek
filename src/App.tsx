import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { usePreferencesStore } from '@/stores/preferencesStore'
import { useTaskStore } from '@/stores/taskStore'

function App() {
  const { theme, setTheme, accentColor } = usePreferencesStore()
  const { tasks, addTask } = useTaskStore()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.style.setProperty('--user-accent', accentColor)
  }, [accentColor])

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light')
  }

  const addTestTask = () => {
    addTask({
      title: `Test Task ${tasks.length + 1}`,
      category: 'school',
      timeEstimate: 'medium',
      deadline: null,
    })
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-svh gap-4">
      <h1 className="text-3xl font-bold text-foreground">FlowWeek</h1>
      <p className="text-muted-foreground">Your week, planned for you.</p>
      <div className="flex gap-3">
        <Button onClick={toggleTheme}>
          Toggle {theme === 'light' ? 'Dark' : 'Light'} Mode
        </Button>
        <Button variant="secondary" onClick={addTestTask}>
          Add Test Task
        </Button>
      </div>
      <div className="mt-4 text-sm text-muted-foreground">
        {tasks.length === 0 ? (
          <p>No tasks yet. Click "Add Test Task" to create one.</p>
        ) : (
          <ul className="space-y-1">
            {tasks.map((task) => (
              <li key={task.id} className="text-foreground">
                {task.title} — {task.category} — {task.timeEstimate}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default App
