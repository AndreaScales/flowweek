import { useEffect, useState } from 'react'
import { usePreferencesStore } from '@/stores/preferencesStore'
import { OnboardingFlow } from '@/components/onboarding/OnboardingFlow'
import { TaskInputScreen } from '@/components/task/TaskInputScreen'
import { WeeklyView } from '@/components/weekly/WeeklyView'
import type { DayOfWeek } from '@/lib/constants'

type AppView = 'onboarding' | 'task-input' | 'weekly' | 'daily'

function App() {
  const { onboardingComplete, theme, accentColor } = usePreferencesStore()
  const [hydrated, setHydrated] = useState(false)
  const [view, setView] = useState<AppView>('task-input')
  const [_selectedDay, setSelectedDay] = useState<DayOfWeek | null>(null)

  useEffect(() => {
    const unsub = usePreferencesStore.persist.onFinishHydration(() => {
      setHydrated(true)
    })
    if (usePreferencesStore.persist.hasHydrated()) {
      setHydrated(true)
    }
    return () => unsub()
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.style.setProperty('--user-accent', accentColor)
  }, [accentColor])

  if (!hydrated) {
    return null
  }

  if (!onboardingComplete) {
    return <OnboardingFlow onComplete={() => setView('task-input')} />
  }

  if (view === 'task-input') {
    return <TaskInputScreen onPlanWeek={() => setView('weekly')} />
  }

  if (view === 'weekly') {
    return (
      <WeeklyView
        onDayClick={(day: DayOfWeek) => {
          setSelectedDay(day)
          setView('daily')
        }}
        onTaskClick={(_taskId: string) => {
          // Task detail — will be built in step 8
        }}
        onAddTask={() => setView('task-input')}
      />
    )
  }

  // Placeholder for daily view — step 7
  return (
    <div className="flex flex-col items-center justify-center min-h-svh gap-4">
      <h1 className="text-3xl font-bold text-foreground">Daily View</h1>
      <p className="text-muted-foreground">Coming in step 7!</p>
      <button
        onClick={() => setView('weekly')}
        className="text-primary underline"
      >
        Back to Weekly View
      </button>
    </div>
  )
}

export default App
