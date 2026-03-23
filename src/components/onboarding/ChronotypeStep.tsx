interface ChronotypeStepProps {
  value: 'morning' | 'night'
  onChange: (type: 'morning' | 'night') => void
}

export function ChronotypeStep({ value, onChange }: ChronotypeStepProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-foreground">Are you a morning or night person?</h2>
      <p className="text-muted-foreground">This helps us place bigger tasks when you have the most energy.</p>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => onChange('morning')}
          className={`flex-1 p-4 rounded-lg text-center transition-colors ${
            value === 'morning'
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
          }`}
        >
          <div className="text-2xl mb-1">☀️</div>
          <div className="font-medium">Morning</div>
          <div className="text-xs opacity-75">I'm sharpest early</div>
        </button>
        <button
          type="button"
          onClick={() => onChange('night')}
          className={`flex-1 p-4 rounded-lg text-center transition-colors ${
            value === 'night'
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
          }`}
        >
          <div className="text-2xl mb-1">🌙</div>
          <div className="font-medium">Night</div>
          <div className="text-xs opacity-75">I come alive later</div>
        </button>
      </div>
    </div>
  )
}
