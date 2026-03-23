import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Category, DayOfWeek, TimeEstimate } from '@/lib/constants'

export interface Subtask {
  id: string
  title: string
  status: 'incomplete' | 'complete'
}

export interface Task {
  id: string
  title: string
  category: Category
  timeEstimate: TimeEstimate
  deadline: string | null // ISO date string
  status: 'incomplete' | 'complete'
  subtasks: Subtask[]
  scheduledDay: DayOfWeek | null
  scheduledTime: string | null // "09:00" format
  manuallyPlaced: boolean
}

export interface ActiveTimer {
  taskId: string
  startedAt: number       // timestamp
  pausedAt: number | null  // timestamp if paused
  currentCycle: number
  totalCycles: number
  isBreak: boolean
}

interface TaskActions {
  addTask: (task: Pick<Task, 'title' | 'category' | 'timeEstimate' | 'deadline'>) => void
  completeTask: (taskId: string) => void
  uncompleteTask: (taskId: string) => void
  toggleSubtask: (taskId: string, subtaskId: string) => void
  addSubtask: (taskId: string, title: string) => void
  moveTask: (taskId: string, day: DayOfWeek, time: string) => void
  removeTask: (taskId: string) => void
  setSchedule: (schedule: Array<{ taskId: string; day: DayOfWeek; time: string }>) => void
  updateTask: (taskId: string, updates: Partial<Task>) => void
  startTimer: (taskId: string, totalCycles: number) => void
  pauseTimer: () => void
  resumeTimer: () => void
  stopTimer: () => void
  advanceTimerCycle: () => void
}

interface TaskStore {
  tasks: Task[]
  activeTimer: ActiveTimer | null
}

export const useTaskStore = create<TaskStore & TaskActions>()(
  persist(
    (set) => ({
      // State
      tasks: [],
      activeTimer: null,

      // Actions
      addTask: (taskData) =>
        set((state) => ({
          tasks: [
            ...state.tasks,
            {
              ...taskData,
              id: crypto.randomUUID(),
              status: 'incomplete',
              subtasks: [],
              scheduledDay: null,
              scheduledTime: null,
              manuallyPlaced: false,
            },
          ],
        })),

      completeTask: (taskId) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  status: 'complete' as const,
                  subtasks: t.subtasks.map((s) => ({ ...s, status: 'complete' as const })),
                }
              : t
          ),
          activeTimer:
            state.activeTimer?.taskId === taskId ? null : state.activeTimer,
        })),

      uncompleteTask: (taskId) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId ? { ...t, status: 'incomplete' as const } : t
          ),
        })),

      toggleSubtask: (taskId, subtaskId) =>
        set((state) => ({
          tasks: state.tasks.map((t) => {
            if (t.id !== taskId) return t
            const updatedSubtasks = t.subtasks.map((s) =>
              s.id === subtaskId
                ? {
                    ...s,
                    status:
                      s.status === 'complete'
                        ? ('incomplete' as const)
                        : ('complete' as const),
                  }
                : s
            )
            const allComplete =
              updatedSubtasks.length > 0 &&
              updatedSubtasks.every((s) => s.status === 'complete')
            return {
              ...t,
              subtasks: updatedSubtasks,
              status: allComplete ? ('complete' as const) : t.status,
            }
          }),
        })),

      addSubtask: (taskId, title) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: [
                    ...t.subtasks,
                    {
                      id: crypto.randomUUID(),
                      title,
                      status: 'incomplete' as const,
                    },
                  ],
                }
              : t
          ),
        })),

      moveTask: (taskId, day, time) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? { ...t, scheduledDay: day, scheduledTime: time, manuallyPlaced: true }
              : t
          ),
        })),

      removeTask: (taskId) =>
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== taskId),
          activeTimer:
            state.activeTimer?.taskId === taskId ? null : state.activeTimer,
        })),

      setSchedule: (schedule) =>
        set((state) => ({
          tasks: state.tasks.map((t) => {
            const entry = schedule.find((s) => s.taskId === t.id)
            if (!entry) return t
            return {
              ...t,
              scheduledDay: entry.day,
              scheduledTime: entry.time,
            }
          }),
        })),

      updateTask: (taskId, updates) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId ? { ...t, ...updates } : t
          ),
        })),

      startTimer: (taskId, totalCycles) =>
        set({
          activeTimer: {
            taskId,
            startedAt: Date.now(),
            pausedAt: null,
            currentCycle: 1,
            totalCycles,
            isBreak: false,
          },
        }),

      pauseTimer: () =>
        set((state) => ({
          activeTimer: state.activeTimer
            ? { ...state.activeTimer, pausedAt: Date.now() }
            : null,
        })),

      resumeTimer: () =>
        set((state) => {
          if (!state.activeTimer || !state.activeTimer.pausedAt) return state
          const pauseDuration = Date.now() - state.activeTimer.pausedAt
          return {
            activeTimer: {
              ...state.activeTimer,
              startedAt: state.activeTimer.startedAt + pauseDuration,
              pausedAt: null,
            },
          }
        }),

      stopTimer: () => set({ activeTimer: null }),

      advanceTimerCycle: () =>
        set((state) => {
          if (!state.activeTimer) return state
          const next = state.activeTimer.currentCycle + (state.activeTimer.isBreak ? 0 : 1)
          return {
            activeTimer: {
              ...state.activeTimer,
              currentCycle: state.activeTimer.isBreak ? state.activeTimer.currentCycle : next,
              isBreak: !state.activeTimer.isBreak,
              startedAt: Date.now(),
              pausedAt: null,
            },
          }
        }),
    }),
    {
      name: 'flowweek-tasks',
    }
  )
)
