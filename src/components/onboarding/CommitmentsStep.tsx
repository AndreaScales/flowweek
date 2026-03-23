import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DaySelector } from './DaySelector'
import type { FixedCommitment } from '@/stores/preferencesStore'
import type { DayOfWeek } from '@/lib/constants'

interface CommitmentsStepProps {
  value: FixedCommitment[]
  onChange: (commitments: FixedCommitment[]) => void
}

const TIME_OPTIONS: string[] = []
for (let h = 6; h <= 23; h++) {
  for (const m of ['00', '30']) {
    TIME_OPTIONS.push(`${h.toString().padStart(2, '0')}:${m}`)
  }
}

function formatTime(time: string) {
  const [h, m] = time.split(':')
  const hour = parseInt(h)
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const display = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour
  return `${display}:${m} ${ampm}`
}

export function CommitmentsStep({ value, onChange }: CommitmentsStepProps) {
  const addCommitment = () => {
    onChange([
      ...value,
      {
        id: crypto.randomUUID(),
        label: '',
        days: [],
        startTime: '09:00',
        endTime: '17:00',
      },
    ])
  }

  const removeCommitment = (id: string) => {
    onChange(value.filter((c) => c.id !== id))
  }

  const updateCommitment = (id: string, updates: Partial<FixedCommitment>) => {
    onChange(value.map((c) => (c.id === id ? { ...c, ...updates } : c)))
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-foreground">What are your fixed weekly commitments?</h2>
      <p className="text-muted-foreground">
        Add things like work hours, classes, or regular appointments. We'll schedule tasks around these.
      </p>

      <div className="space-y-4">
        {value.map((commitment) => (
          <div key={commitment.id} className="p-4 rounded-lg bg-card border space-y-3">
            <div className="flex items-center gap-2">
              <Input
                placeholder="e.g., Work, Class, Gym"
                value={commitment.label}
                onChange={(e) => updateCommitment(commitment.id, { label: e.target.value })}
                className="flex-1"
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeCommitment(commitment.id)}
                className="text-muted-foreground hover:text-destructive"
              >
                ✕
              </Button>
            </div>

            <DaySelector
              selected={commitment.days}
              onChange={(days: DayOfWeek[]) => updateCommitment(commitment.id, { days })}
            />

            <div className="flex items-center gap-2">
              <select
                value={commitment.startTime}
                onChange={(e) => updateCommitment(commitment.id, { startTime: e.target.value })}
                className="flex-1 h-9 rounded-md border bg-background px-3 text-sm"
              >
                {TIME_OPTIONS.map((t) => (
                  <option key={t} value={t}>{formatTime(t)}</option>
                ))}
              </select>
              <span className="text-muted-foreground text-sm">to</span>
              <select
                value={commitment.endTime}
                onChange={(e) => updateCommitment(commitment.id, { endTime: e.target.value })}
                className="flex-1 h-9 rounded-md border bg-background px-3 text-sm"
              >
                {TIME_OPTIONS.map((t) => (
                  <option key={t} value={t}>{formatTime(t)}</option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </div>

      <Button variant="outline" onClick={addCommitment} className="w-full">
        + Add commitment
      </Button>

      {value.length === 0 && (
        <p className="text-xs text-muted-foreground text-center">
          No fixed commitments? That's fine — skip ahead.
        </p>
      )}
    </div>
  )
}
