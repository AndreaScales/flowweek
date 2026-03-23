import { DAYS_OF_WEEK, DAY_SHORT_LABELS, type DayOfWeek } from '@/lib/constants'

interface DaySelectorProps {
  selected: DayOfWeek[]
  onChange: (days: DayOfWeek[]) => void
}

export function DaySelector({ selected, onChange }: DaySelectorProps) {
  const toggle = (day: DayOfWeek) => {
    if (selected.includes(day)) {
      onChange(selected.filter((d) => d !== day))
    } else {
      onChange([...selected, day])
    }
  }

  return (
    <div className="flex gap-2 flex-wrap">
      {DAYS_OF_WEEK.map((day) => (
        <button
          key={day}
          type="button"
          onClick={() => toggle(day)}
          className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            selected.includes(day)
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
          }`}
        >
          {DAY_SHORT_LABELS[day]}
        </button>
      ))}
    </div>
  )
}
