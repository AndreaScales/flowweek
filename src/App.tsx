import { useEffect, useState } from 'react'
import { usePreferencesStore } from '@/stores/preferencesStore'
import { OnboardingFlow } from '@/components/onboarding/OnboardingFlow'

function App() {
  const { onboardingComplete, theme, accentColor } = usePreferencesStore()
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    // Wait for Zustand persist to finish hydrating from localStorage
    const unsub = usePreferencesStore.persist.onFinishHydration(() => {
      setHydrated(true)
    })
    // If already hydrated (sync storage), set immediately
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
    return null // Brief flash while localStorage loads
  }

  if (!onboardingComplete) {
    return <OnboardingFlow onComplete={() => {}} />
  }

  // Placeholder for main app — will be built in later steps
  return (
    <div className="flex flex-col items-center justify-center min-h-svh gap-4">
      <h1 className="text-3xl font-bold text-foreground">FlowWeek</h1>
      <p className="text-muted-foreground">Onboarding complete! Main app coming soon.</p>
    </div>
  )
}

export default App
