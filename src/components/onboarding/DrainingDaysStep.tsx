import { DaySelector } from './DaySelector'
import type { DayOfWeek } from '@/lib/constants'

interface DrainingDaysStepProps {
  value: DayOfWeek[]
  onChange: (days: DayOfWeek[]) => void
}

export function DrainingDaysStep({ value, onChange }: DrainingDaysStepProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-foreground">Which days feel the most draining?</h2>
      <p className="text-muted-foreground">We'll keep heavy tasks away from these days.</p>
      <DaySelector selected={value} onChange={onChange} />
    </div>
  )
}
