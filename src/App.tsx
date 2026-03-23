import { useEffect, useState } from 'react'
import { usePreferencesStore } from '@/stores/preferencesStore'
import { useTaskStore } from '@/stores/taskStore'
import { OnboardingFlow } from '@/components/onboarding/OnboardingFlow'
import { TaskInputScreen } from '@/components/task/TaskInputScreen'
import { WeeklyView } from '@/components/weekly/WeeklyView'
import { DailyView } from '@/components/daily/DailyView'
import { TaskDetail } from '@/components/task/TaskDetail'
import { SettingsPanel } from '@/components/settings/SettingsPanel'
import type { DayOfWeek } from '@/lib/constants'

type AppView = 'onboarding' | 'task-input' | 'weekly' | 'daily'

function App() {
  const { onboardingComplete, theme, accentColor } = usePreferencesStore()
  const [hydrated, setHydrated] = useState(false)
  const [view, setView] = useState<AppView>('task-input')
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('mon')
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [showSettings, setShowSettings] = useState(false)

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

  const openTaskDetail = (taskId: string) => {
    if (view === 'weekly') {
      const task = useTaskStore.getState().tasks.find((t) => t.id === taskId)
      if (task?.scheduledDay) {
        setSelectedDay(task.scheduledDay)
        setView('daily')
      }
    }
    setSelectedTaskId(taskId)
  }

  if (!hydrated) {
    return null
  }

  if (!onboardingComplete) {
    return <OnboardingFlow onComplete={() => setView('task-input')} />
  }

  if (view === 'task-input') {
    return <TaskInputScreen onPlanWeek={() => setView('weekly')} />
  }

  return (
    <>
      {view === 'weekly' && (
        <WeeklyView
          onDayClick={(day: DayOfWeek) => {
            setSelectedDay(day)
            setView('daily')
          }}
          onTaskClick={openTaskDetail}
          onAddTask={() => setView('task-input')}
          onOpenSettings={() => setShowSettings(true)}
        />
      )}

      {view === 'daily' && (
        <DailyView
          day={selectedDay}
          onBack={() => setView('weekly')}
          onDayChange={(day) => setSelectedDay(day)}
          onTaskClick={openTaskDetail}
        />
      )}

      {selectedTaskId && (
        <TaskDetail
          taskId={selectedTaskId}
          onClose={() => setSelectedTaskId(null)}
        />
      )}

      {showSettings && (
        <SettingsPanel onClose={() => setShowSettings(false)} />
      )}
    </>
  )
}

export default App
