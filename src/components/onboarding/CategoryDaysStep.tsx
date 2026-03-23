import { DaySelector } from './DaySelector'
import { CATEGORIES, CATEGORY_LABELS, CATEGORY_COLORS, type Category, type DayOfWeek } from '@/lib/constants'

interface CategoryDaysStepProps {
  value: Record<Category, DayOfWeek[]>
  onChange: (map: Record<Category, DayOfWeek[]>) => void
}

export function CategoryDaysStep({ value, onChange }: CategoryDaysStepProps) {
  const updateCategory = (category: Category, days: DayOfWeek[]) => {
    onChange({ ...value, [category]: days })
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Which categories take up most time on which days?</h2>
      <p className="text-muted-foreground">Map each area of your life to the days it's most active.</p>
      {CATEGORIES.map((category) => (
        <div key={category} className="space-y-2">
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: CATEGORY_COLORS[category] }}
            />
            <span className="text-sm font-medium text-foreground">
              {CATEGORY_LABELS[category]}
            </span>
          </div>
          <DaySelector
            selected={value[category]}
            onChange={(days) => updateCategory(category, days)}
          />
        </div>
      ))}
    </div>
  )
}
