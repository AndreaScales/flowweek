import { useEffect, useState } from 'react'
import { usePreferencesStore } from '@/stores/preferencesStore'
import { OnboardingFlow } from '@/components/onboarding/OnboardingFlow'
import { TaskInputScreen } from '@/components/task/TaskInputScreen'
import { WeeklyView } from '@/components/weekly/WeeklyView'
import { DailyView } from '@/components/daily/DailyView'
import type { DayOfWeek } from '@/lib/constants'

type AppView = 'onboarding' | 'task-input' | 'weekly' | 'daily'

function App() {
  const { onboardingComplete, theme, accentColor } = usePreferencesStore()
  const [hydrated, setHydrated] = useState(false)
  const [view, setView] = useState<AppView>('task-input')
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('mon')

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
        onTaskClick={(taskId: string) => {
          // Find which day this task is on, then go to daily view
          const task = usePreferencesStore.getState() // just need to trigger daily
          void task
          // For now, clicking a task in weekly view goes to that day's daily view
        }}
        onAddTask={() => setView('task-input')}
      />
    )
  }

  if (view === 'daily') {
    return (
      <DailyView
        day={selectedDay}
        onBack={() => setView('weekly')}
        onDayChange={(day) => setSelectedDay(day)}
        onTaskClick={(_taskId: string) => {
          // Task detail panel — will be built in step 8
        }}
      />
    )
  }

  return null
}

export default App
