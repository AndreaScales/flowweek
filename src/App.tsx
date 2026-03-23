import { useEffect, useState } from 'react'
import { usePreferencesStore } from '@/stores/preferencesStore'
import { OnboardingFlow } from '@/components/onboarding/OnboardingFlow'
import { TaskInputScreen } from '@/components/task/TaskInputScreen'

type AppView = 'onboarding' | 'task-input' | 'weekly'

function App() {
  const { onboardingComplete, theme, accentColor } = usePreferencesStore()
  const [hydrated, setHydrated] = useState(false)
  const [view, setView] = useState<AppView>('task-input')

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

  // Placeholder for weekly view — will be built in step 6
  return (
    <div className="flex flex-col items-center justify-center min-h-svh gap-4">
      <h1 className="text-3xl font-bold text-foreground">FlowWeek</h1>
      <p className="text-muted-foreground">Weekly view coming soon!</p>
    </div>
  )
}

export default App
