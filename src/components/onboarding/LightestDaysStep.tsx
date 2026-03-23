import { DaySelector } from './DaySelector'
import type { DayOfWeek } from '@/lib/constants'

interface LightestDaysStepProps {
  value: DayOfWeek[]
  onChange: (days: DayOfWeek[]) => void
}

export function LightestDaysStep({ value, onChange }: LightestDaysStepProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-foreground">Which days do you want to be the lightest?</h2>
      <p className="text-muted-foreground">We'll minimize what gets scheduled here.</p>
      <DaySelector selected={value} onChange={onChange} />
    </div>
  )
}
