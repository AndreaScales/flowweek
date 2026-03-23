import { ACCENT_COLORS } from '@/lib/constants'

interface ThemeStepProps {
  theme: 'light' | 'dark'
  accentColor: string
  onThemeChange: (theme: 'light' | 'dark') => void
  onAccentChange: (color: string) => void
}

export function ThemeStep({ theme, accentColor, onThemeChange, onAccentChange }: ThemeStepProps) {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Make it yours</h2>
      <p className="text-muted-foreground">Choose your theme and accent color.</p>

      <div className="space-y-3">
        <span className="text-sm font-medium text-foreground">Theme</span>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => onThemeChange('light')}
            className={`flex-1 p-4 rounded-lg text-center transition-colors ${
              theme === 'light'
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
            }`}
          >
            <div className="text-2xl mb-1">☀️</div>
            <div className="font-medium">Light</div>
          </button>
          <button
            type="button"
            onClick={() => onThemeChange('dark')}
            className={`flex-1 p-4 rounded-lg text-center transition-colors ${
              theme === 'dark'
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
            }`}
          >
            <div className="text-2xl mb-1">🌙</div>
            <div className="font-medium">Dark</div>
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <span className="text-sm font-medium text-foreground">Accent Color</span>
        <div className="flex gap-3 flex-wrap">
          {ACCENT_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => onAccentChange(color)}
              className={`w-10 h-10 rounded-full transition-all ${
                accentColor === color
                  ? 'ring-2 ring-offset-2 ring-offset-background scale-110'
                  : 'hover:scale-105'
              }`}
              style={{
                backgroundColor: color,
                ringColor: accentColor === color ? color : undefined,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
