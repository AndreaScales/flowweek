import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { usePreferencesStore } from '@/stores/preferencesStore'
import { useTaskStore } from '@/stores/taskStore'
import { ACCENT_COLORS } from '@/lib/constants'
import { redistribute } from '@/lib/redistributor'
import { DaySelector } from '@/components/onboarding/DaySelector'
import { CategoryDaysStep } from '@/components/onboarding/CategoryDaysStep'
import { CommitmentsStep } from '@/components/onboarding/CommitmentsStep'
import type { DayOfWeek, Category } from '@/lib/constants'
import type { FixedCommitment } from '@/stores/preferencesStore'

interface SettingsPanelProps {
  onClose: () => void
}

export function SettingsPanel({ onClose }: SettingsPanelProps) {
  const prefs = usePreferencesStore()
  const setSchedule = useTaskStore((s) => s.setSchedule)

  const [expandedSection, setExpandedSection] = useState<string | null>(null)

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section)
  }

  const handleThemeChange = (theme: 'light' | 'dark') => {
    prefs.setTheme(theme)
    document.documentElement.setAttribute('data-theme', theme)
  }

  const handleAccentChange = (color: string) => {
    prefs.setAccentColor(color)
    document.documentElement.style.setProperty('--user-accent', color)
  }

  const triggerRedistribution = () => {
    const currentTasks = useTaskStore.getState().tasks
    const currentPrefs = usePreferencesStore.getState()
    const result = redistribute(currentTasks, currentPrefs)
    setSchedule(result.schedule)
  }

  const handleBusyDaysChange = (days: DayOfWeek[]) => {
    prefs.setBusyDays(days)
    setTimeout(triggerRedistribution, 100)
  }

  const handleCategoryDayMapChange = (map: Record<Category, DayOfWeek[]>) => {
    prefs.setCategoryDayMap(map)
    setTimeout(triggerRedistribution, 100)
  }

  const handleDrainingDaysChange = (days: DayOfWeek[]) => {
    prefs.setDrainingDays(days)
    setTimeout(triggerRedistribution, 100)
  }

  const handleLightestDaysChange = (days: DayOfWeek[]) => {
    prefs.setLightestDays(days)
    setTimeout(triggerRedistribution, 100)
  }

  const handleChronotypeChange = (type: 'morning' | 'night') => {
    prefs.setChronotype(type)
    setTimeout(triggerRedistribution, 100)
  }

  const handleCommitmentsChange = (commitments: FixedCommitment[]) => {
    prefs.setFixedCommitments(commitments)
    setTimeout(triggerRedistribution, 100)
  }

  const handleReset = () => {
    if (confirm('Clear all data and start over?')) {
      localStorage.removeItem('flowweek-preferences')
      localStorage.removeItem('flowweek-tasks')
      window.location.reload()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-md bg-card rounded-t-xl sm:rounded-xl border p-6 space-y-4 max-h-[85vh] overflow-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">Settings</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-lg">
            ✕
          </button>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">Theme</p>
          <div className="flex gap-2">
            <button
              onClick={() => handleThemeChange('light')}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
                prefs.theme === 'light'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground'
              }`}
            >
              Light
            </button>
            <button
              onClick={() => handleThemeChange('dark')}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
                prefs.theme === 'dark'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground'
              }`}
            >
              Dark
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">Accent Color</p>
          <div className="flex gap-2 flex-wrap">
            {ACCENT_COLORS.map((color) => (
              <button
                key={color}
                onClick={() => handleAccentChange(color)}
                className={`w-8 h-8 rounded-full transition-all ${
                  prefs.accentColor === color
                    ? 'ring-2 ring-offset-2 ring-offset-background scale-110'
                    : 'hover:scale-105'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        <div className="space-y-1 pt-2 border-t">
          <p className="text-sm font-medium text-foreground mb-2">Weekly Rhythm</p>

          <button onClick={() => toggleSection('busy')} className="w-full text-left text-sm py-2 px-3 rounded-md hover:bg-accent/50 text-foreground">
            {expandedSection === 'busy' ? '▾' : '▸'} Busiest Days
          </button>
          {expandedSection === 'busy' && (
            <div className="px-3 pb-2">
              <DaySelector selected={prefs.busyDays} onChange={handleBusyDaysChange} />
            </div>
          )}

          <button onClick={() => toggleSection('categories')} className="w-full text-left text-sm py-2 px-3 rounded-md hover:bg-accent/50 text-foreground">
            {expandedSection === 'categories' ? '▾' : '▸'} Category-Day Mapping
          </button>
          {expandedSection === 'categories' && (
            <div className="px-3 pb-2">
              <CategoryDaysStep value={prefs.categoryDayMap} onChange={handleCategoryDayMapChange} />
            </div>
          )}

          <button onClick={() => toggleSection('draining')} className="w-full text-left text-sm py-2 px-3 rounded-md hover:bg-accent/50 text-foreground">
            {expandedSection === 'draining' ? '▾' : '▸'} Draining Days
          </button>
          {expandedSection === 'draining' && (
            <div className="px-3 pb-2">
              <DaySelector selected={prefs.drainingDays} onChange={handleDrainingDaysChange} />
            </div>
          )}

          <button onClick={() => toggleSection('lightest')} className="w-full text-left text-sm py-2 px-3 rounded-md hover:bg-accent/50 text-foreground">
            {expandedSection === 'lightest' ? '▾' : '▸'} Lightest Days
          </button>
          {expandedSection === 'lightest' && (
            <div className="px-3 pb-2">
              <DaySelector selected={prefs.lightestDays} onChange={handleLightestDaysChange} />
            </div>
          )}

          <button onClick={() => toggleSection('chronotype')} className="w-full text-left text-sm py-2 px-3 rounded-md hover:bg-accent/50 text-foreground">
            {expandedSection === 'chronotype' ? '▾' : '▸'} Morning / Night
          </button>
          {expandedSection === 'chronotype' && (
            <div className="px-3 pb-2 flex gap-2">
              <button
                onClick={() => handleChronotypeChange('morning')}
                className={`flex-1 py-2 rounded-md text-sm ${
                  prefs.chronotype === 'morning' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
                }`}
              >
                Morning
              </button>
              <button
                onClick={() => handleChronotypeChange('night')}
                className={`flex-1 py-2 rounded-md text-sm ${
                  prefs.chronotype === 'night' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
                }`}
              >
                Night
              </button>
            </div>
          )}

          <button onClick={() => toggleSection('commitments')} className="w-full text-left text-sm py-2 px-3 rounded-md hover:bg-accent/50 text-foreground">
            {expandedSection === 'commitments' ? '▾' : '▸'} Fixed Commitments
          </button>
          {expandedSection === 'commitments' && (
            <div className="px-3 pb-2">
              <CommitmentsStep value={prefs.fixedCommitments} onChange={handleCommitmentsChange} />
            </div>
          )}
        </div>

        <div className="pt-2 border-t">
          <Button variant="destructive" onClick={handleReset} className="w-full" size="sm">
            Reset All Data
          </Button>
        </div>
      </div>
    </div>
  )
}
