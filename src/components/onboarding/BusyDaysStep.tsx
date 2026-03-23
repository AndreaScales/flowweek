import { DaySelector } from './DaySelector'
import type { DayOfWeek } from '@/lib/constants'

interface BusyDaysStepProps {
  value: DayOfWeek[]
  onChange: (days: DayOfWeek[]) => void
}

export function BusyDaysStep({ value, onChange }: BusyDaysStepProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-foreground">Which days are your busiest?</h2>
      <p className="text-muted-foreground">Select the days that are typically packed. We'll go lighter on these.</p>
      <DaySelector selected={value} onChange={onChange} />
    </div>
  )
}
