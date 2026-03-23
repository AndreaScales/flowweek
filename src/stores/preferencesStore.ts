import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Category, DayOfWeek } from '@/lib/constants'

export interface FixedCommitment {
  id: string
  label: string
  days: DayOfWeek[]
  startTime: string // "09:00" format
  endTime: string   // "17:00" format
}

export interface Preferences {
  userName: string
  busyDays: DayOfWeek[]
  categoryDayMap: Record<Category, DayOfWeek[]>
  drainingDays: DayOfWeek[]
  lightestDays: DayOfWeek[]
  chronotype: 'morning' | 'night'
  fixedCommitments: FixedCommitment[]
  theme: 'light' | 'dark'
  accentColor: string
  onboardingComplete: boolean
}

interface PreferencesActions {
  setUserName: (name: string) => void
  setBusyDays: (days: DayOfWeek[]) => void
  setCategoryDayMap: (map: Record<Category, DayOfWeek[]>) => void
  setDrainingDays: (days: DayOfWeek[]) => void
  setLightestDays: (days: DayOfWeek[]) => void
  setChronotype: (type: 'morning' | 'night') => void
  setFixedCommitments: (commitments: FixedCommitment[]) => void
  setTheme: (theme: 'light' | 'dark') => void
  setAccentColor: (color: string) => void
  completeOnboarding: () => void
  updatePreferences: (partial: Partial<Preferences>) => void
}

const defaultCategoryDayMap: Record<Category, DayOfWeek[]> = {
  school: [],
  work: [],
  business: [],
  motherhood: [],
}

export const usePreferencesStore = create<Preferences & PreferencesActions>()(
  persist(
    (set) => ({
      // State
      userName: '',
      busyDays: [],
      categoryDayMap: defaultCategoryDayMap,
      drainingDays: [],
      lightestDays: [],
      chronotype: 'morning',
      fixedCommitments: [],
      theme: 'light',
      accentColor: '#3B82F6',
      onboardingComplete: false,

      // Actions
      setUserName: (name) => set({ userName: name }),
      setBusyDays: (days) => set({ busyDays: days }),
      setCategoryDayMap: (map) => set({ categoryDayMap: map }),
      setDrainingDays: (days) => set({ drainingDays: days }),
      setLightestDays: (days) => set({ lightestDays: days }),
      setChronotype: (type) => set({ chronotype: type }),
      setFixedCommitments: (commitments) => set({ fixedCommitments: commitments }),
      setTheme: (theme) => set({ theme }),
      setAccentColor: (color) => set({ accentColor: color }),
      completeOnboarding: () => set({ onboardingComplete: true }),
      updatePreferences: (partial) => set(partial),
    }),
    {
      name: 'flowweek-preferences',
    }
  )
)
