import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { useTaskStore, type ActiveTimer } from '@/stores/taskStore'
import {
  POMODORO_WORK_MINUTES,
  POMODORO_SHORT_BREAK_MINUTES,
  POMODORO_LONG_BREAK_MINUTES,
  POMODORO_LONG_BREAK_INTERVAL,
} from '@/lib/constants'
import type { Task } from '@/stores/taskStore'

interface FocusTimerProps {
  task: Task
  onComplete: () => void
}

function getCyclesForEstimate(estimate: string): number {
  switch (estimate) {
    case 'quick': return 1
    case 'medium': return 3
    case 'deep': return 8
    default: return 1
  }
}

function getCycleDurationMinutes(timer: ActiveTimer): number {
  if (timer.isBreak) {
    // Long break every 4 cycles
    if (timer.currentCycle % POMODORO_LONG_BREAK_INTERVAL === 0) {
      return POMODORO_LONG_BREAK_MINUTES
    }
    return POMODORO_SHORT_BREAK_MINUTES
  }
  return POMODORO_WORK_MINUTES
}

export function FocusTimer({ task, onComplete }: FocusTimerProps) {
  const activeTimer = useTaskStore((s) => s.activeTimer)
  const startTimer = useTaskStore((s) => s.startTimer)
  const pauseTimer = useTaskStore((s) => s.pauseTimer)
  const resumeTimer = useTaskStore((s) => s.resumeTimer)
  const stopTimer = useTaskStore((s) => s.stopTimer)
  const advanceTimerCycle = useTaskStore((s) => s.advanceTimerCycle)

  const isActive = activeTimer?.taskId === task.id
  const [remainingSeconds, setRemainingSeconds] = useState(0)

  const calcRemaining = useCallback(() => {
    if (!activeTimer || activeTimer.taskId !== task.id) return 0
    const cycleDuration = getCycleDurationMinutes(activeTimer) * 60 * 1000
    const elapsed = activeTimer.pausedAt
      ? activeTimer.pausedAt - activeTimer.startedAt
      : Date.now() - activeTimer.startedAt
    const remaining = Math.max(0, cycleDuration - elapsed)
    return Math.ceil(remaining / 1000)
  }, [activeTimer, task.id])

  useEffect(() => {
    if (!isActive) return

    setRemainingSeconds(calcRemaining())

    const interval = setInterval(() => {
      const secs = calcRemaining()
      setRemainingSeconds(secs)

      if (secs <= 0 && !activeTimer?.pausedAt) {
        // Cycle complete
        if (activeTimer && !activeTimer.isBreak && activeTimer.currentCycle >= activeTimer.totalCycles) {
          // All cycles done
          stopTimer()
        } else {
          advanceTimerCycle()
        }
      }
    }, 250)

    return () => clearInterval(interval)
  }, [isActive, activeTimer, calcRemaining, advanceTimerCycle, stopTimer])

  const handleStart = () => {
    const cycles = getCyclesForEstimate(task.timeEstimate)
    startTimer(task.id, cycles)
  }

  const minutes = Math.floor(remainingSeconds / 60)
  const seconds = remainingSeconds % 60

  // Calculate progress for the ring
  const totalSeconds = isActive && activeTimer
    ? getCycleDurationMinutes(activeTimer) * 60
    : POMODORO_WORK_MINUTES * 60
  const progress = isActive ? 1 - remainingSeconds / totalSeconds : 0

  // SVG circle parameters
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference * (1 - progress)

  if (!isActive) {
    return (
      <div className="text-center space-y-3">
        <p className="text-sm font-medium text-foreground">Focus Timer</p>
        <p className="text-xs text-muted-foreground">
          {getCyclesForEstimate(task.timeEstimate)} cycle{getCyclesForEstimate(task.timeEstimate) > 1 ? 's' : ''} × {POMODORO_WORK_MINUTES} min
        </p>
        <Button onClick={handleStart} size="sm">
          Start Focus
        </Button>
      </div>
    )
  }

  return (
    <div className="text-center space-y-3">
      <p className="text-sm font-medium text-foreground">
        {activeTimer?.isBreak ? 'Break' : 'Focus'}
      </p>

      {/* Timer ring */}
      <div className="relative inline-flex items-center justify-center">
        <svg width="140" height="140" className="-rotate-90">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="var(--border)"
            strokeWidth="6"
          />
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="var(--user-accent)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-250"
          />
        </svg>
        <div className="absolute text-2xl font-mono font-bold text-foreground">
          {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Cycle {activeTimer?.currentCycle} of {activeTimer?.totalCycles}
      </p>

      <div className="flex gap-2 justify-center">
        {activeTimer?.pausedAt ? (
          <Button onClick={resumeTimer} size="sm" variant="outline">
            Resume
          </Button>
        ) : (
          <Button onClick={pauseTimer} size="sm" variant="outline">
            Pause
          </Button>
        )}
        <Button
          onClick={() => {
            stopTimer()
            onComplete()
          }}
          size="sm"
        >
          I'm Done
        </Button>
      </div>
    </div>
  )
}
