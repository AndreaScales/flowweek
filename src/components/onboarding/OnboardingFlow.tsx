import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { usePreferencesStore, type FixedCommitment } from '@/stores/preferencesStore'
import type { Category, DayOfWeek } from '@/lib/constants'
import { NameStep } from './NameStep'
import { BusyDaysStep } from './BusyDaysStep'
import { CategoryDaysStep } from './CategoryDaysStep'
import { DrainingDaysStep } from './DrainingDaysStep'
import { LightestDaysStep } from './LightestDaysStep'
import { ChronotypeStep } from './ChronotypeStep'
import { CommitmentsStep } from './CommitmentsStep'
import { ThemeStep } from './ThemeStep'

const TOTAL_STEPS = 8

interface OnboardingFlowProps {
  onComplete: () => void
}

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const [step, setStep] = useState(1)

  // Local state for all onboarding answers
  const [name, setName] = useState('')
  const [busyDays, setBusyDays] = useState<DayOfWeek[]>([])
  const [categoryDayMap, setCategoryDayMap] = useState<Record<Category, DayOfWeek[]>>({
    school: [],
    work: [],
    business: [],
    motherhood: [],
  })
  const [drainingDays, setDrainingDays] = useState<DayOfWeek[]>([])
  const [lightestDays, setLightestDays] = useState<DayOfWeek[]>([])
  const [chronotype, setChronotype] = useState<'morning' | 'night'>('morning')
  const [commitments, setCommitments] = useState<FixedCommitment[]>([])
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [accentColor, setAccentColor] = useState('#3B82F6')

  const store = usePreferencesStore()

  // Apply theme and accent color live during onboarding
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.style.setProperty('--user-accent', accentColor)
  }, [accentColor])

  const canProceed = () => {
    if (step === 1) return name.trim().length > 0
    return true
  }

  const handleNext = () => {
    if (step < TOTAL_STEPS) {
      setStep(step + 1)
    } else {
      // Save everything to the store
      store.setUserName(name.trim())
      store.setBusyDays(busyDays)
      store.setCategoryDayMap(categoryDayMap)
      store.setDrainingDays(drainingDays)
      store.setLightestDays(lightestDays)
      store.setChronotype(chronotype)
      store.setFixedCommitments(commitments)
      store.setTheme(theme)
      store.setAccentColor(accentColor)
      store.completeOnboarding()
      onComplete()
    }
  }

  const handleBack = () => {
    if (step > 1) setStep(step - 1)
  }

  const renderStep = () => {
    switch (step) {
      case 1:
        return <NameStep value={name} onChange={setName} />
      case 2:
        return <BusyDaysStep value={busyDays} onChange={setBusyDays} />
      case 3:
        return <CategoryDaysStep value={categoryDayMap} onChange={setCategoryDayMap} />
      case 4:
        return <DrainingDaysStep value={drainingDays} onChange={setDrainingDays} />
      case 5:
        return <LightestDaysStep value={lightestDays} onChange={setLightestDays} />
      case 6:
        return <ChronotypeStep value={chronotype} onChange={setChronotype} />
      case 7:
        return <CommitmentsStep value={commitments} onChange={setCommitments} />
      case 8:
        return (
          <ThemeStep
            theme={theme}
            accentColor={accentColor}
            onThemeChange={setTheme}
            onAccentChange={setAccentColor}
          />
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-svh flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <Progress value={(step / TOTAL_STEPS) * 100} className="h-1" />
        <p className="text-xs text-muted-foreground text-center">
          Step {step} of {TOTAL_STEPS}
        </p>

        {renderStep()}

        <div className="flex gap-3">
          {step > 1 && (
            <Button variant="outline" onClick={handleBack} className="flex-1">
              Back
            </Button>
          )}
          <Button
            onClick={handleNext}
            disabled={!canProceed()}
            className="flex-1"
          >
            {step === TOTAL_STEPS ? 'Start Planning' : 'Next'}
          </Button>
        </div>
      </div>
    </div>
  )
}
