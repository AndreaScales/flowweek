import { useState } from 'react'
import { Button } from '@/components/ui/button'

function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light'
    setTheme(next)
    document.documentElement.setAttribute('data-theme', next)
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-svh gap-4">
      <h1 className="text-3xl font-bold text-foreground">FlowWeek</h1>
      <p className="text-muted-foreground">Your week, planned for you.</p>
      <div className="flex gap-3">
        <Button onClick={toggleTheme}>
          Toggle {theme === 'light' ? 'Dark' : 'Light'} Mode
        </Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
      </div>
      <div className="flex gap-2 mt-4">
        <div className="w-8 h-8 rounded-full" style={{ backgroundColor: 'var(--category-school)' }} />
        <div className="w-8 h-8 rounded-full" style={{ backgroundColor: 'var(--category-work)' }} />
        <div className="w-8 h-8 rounded-full" style={{ backgroundColor: 'var(--category-business)' }} />
        <div className="w-8 h-8 rounded-full" style={{ backgroundColor: 'var(--category-motherhood)' }} />
      </div>
    </div>
  )
}

export default App
