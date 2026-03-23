import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface NameStepProps {
  value: string
  onChange: (value: string) => void
}

export function NameStep({ value, onChange }: NameStepProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-foreground">Welcome to FlowWeek</h2>
      <p className="text-muted-foreground">Let's start with your name.</p>
      <div className="space-y-2">
        <Label htmlFor="name">What should we call you?</Label>
        <Input
          id="name"
          placeholder="Enter your name"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoFocus
        />
      </div>
    </div>
  )
}
