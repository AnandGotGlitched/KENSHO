import { useCallback, useEffect, useRef, useState } from 'react'
import { playCompletionChime } from '../utils/sound'
import {
  getModeDurationMs,
  loadJSON,
  saveJSON,
  STORAGE_KEYS,
} from '../utils/storage'

function createInitialTimerState(settings) {
  const defaultMs = getModeDurationMs('focus', settings)
  const saved = loadJSON(STORAGE_KEYS.timer, null)
  if (!saved || !saved.mode) {
    return {
      mode: 'focus',
      status: 'idle',
      remainingMs: defaultMs,
      targetEndTime: null,
      activeTaskId: null,
      sessionDurationMs: defaultMs,
    }
  }

  const fallbackDuration = getModeDurationMs(saved.mode, settings)
  const sessionDurationMs =
    typeof saved.sessionDurationMs === 'number' && saved.sessionDurationMs > 0
      ? saved.sessionDurationMs
      : fallbackDuration

  if (saved.status === 'running' && typeof saved.targetEndTime === 'number') {
    const remaining = Math.max(0, saved.targetEndTime - Date.now())
    return {
      mode: saved.mode,
      status: 'running',
      remainingMs: remaining,
      targetEndTime: saved.targetEndTime,
      activeTaskId: saved.activeTaskId ?? null,
      sessionDurationMs,
    }
  }

  return {
    mode: saved.mode,
    status: saved.status === 'paused' ? 'paused' : 'idle',
    remainingMs:
      saved.status === 'paused' && typeof saved.remainingMs === 'number'
        ? Math.max(0, saved.remainingMs)
        : fallbackDuration,
    targetEndTime: null,
    activeTaskId: saved.activeTaskId ?? null,
    sessionDurationMs,
  }
}

export function usePomodoroTimer({ settings, onSessionComplete }) {
  const [timer, setTimer] = useState(() => createInitialTimerState(settings))
  const [completionNotice, setCompletionNotice] = useState(null)

  const timerRef = useRef(timer)
  const onCompleteRef = useRef(onSessionComplete)
  const settingsRef = useRef(settings)
  const handledEndTimestampRef = useRef(null)

  useEffect(() => {
    timerRef.current = timer
    saveJSON(STORAGE_KEYS.timer, timer)
  }, [timer])

  useEffect(() => {
    onCompleteRef.current = onSessionComplete
  }, [onSessionComplete])

  useEffect(() => {
    settingsRef.current = settings
  }, [settings])

  const syncClock = useCallback(() => {
    const current = timerRef.current
    if (
      current.status !== 'running' ||
      typeof current.targetEndTime !== 'number'
    ) {
      return
    }

    const remaining = current.targetEndTime - Date.now()

    if (remaining > 0) {
      setTimer((prev) => {
        if (
          prev.status !== 'running' ||
          typeof prev.targetEndTime !== 'number'
        ) {
          return prev
        }
        const nextRemaining = Math.max(0, prev.targetEndTime - Date.now())
        if (
          Math.ceil(nextRemaining / 1000) ===
          Math.ceil(prev.remainingMs / 1000)
        ) {
          return prev
        }
        return { ...prev, remainingMs: nextRemaining }
      })
      return
    }

    if (handledEndTimestampRef.current === current.targetEndTime) {
      return
    }
    handledEndTimestampRef.current = current.targetEndTime

    const activeSettings = settingsRef.current
    const completedMinutes = Math.max(
      1,
      Math.round(current.sessionDurationMs / 60000),
    )

    if (activeSettings.soundEnabled) {
      playCompletionChime(current.mode)
    }

    onCompleteRef.current?.({
      mode: current.mode,
      durationMinutes: completedMinutes,
      taskId: current.activeTaskId,
    })

    if (current.mode === 'focus') {
      setCompletionNotice(
        `Focus session complete (+${completedMinutes} min logged).`,
      )
    } else {
      setCompletionNotice('Break complete. Ready for your next focus block.')
    }

    const nextMode = current.mode === 'focus' ? 'shortBreak' : 'focus'
    const nextDurationMs = getModeDurationMs(nextMode, activeSettings)
    const shouldAutoStart =
      current.mode === 'focus' && Boolean(activeSettings.autoStartBreaks)

    setTimer((prev) => ({
      ...prev,
      mode: nextMode,
      status: shouldAutoStart ? 'running' : 'idle',
      remainingMs: nextDurationMs,
      targetEndTime: shouldAutoStart ? Date.now() + nextDurationMs : null,
      sessionDurationMs: nextDurationMs,
    }))
  }, [])

  // Track wall-clock elapsed time accurately, including when tab is inactive
  useEffect(() => {
    if (timer.status !== 'running' || typeof timer.targetEndTime !== 'number') {
      return undefined
    }

    const immediateTimerId = window.setTimeout(syncClock, 0)
    const intervalId = window.setInterval(syncClock, 250)

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        syncClock()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityOrFocus)
    window.addEventListener('focus', syncClock)

    return () => {
      window.clearTimeout(immediateTimerId)
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus)
      window.removeEventListener('focus', syncClock)
    }
  }, [timer.status, timer.targetEndTime, syncClock])

  const start = useCallback(() => {
    setCompletionNotice(null)
    setTimer((prev) => {
      if (prev.status === 'running') return prev
      const configuredDurationMs = getModeDurationMs(
        prev.mode,
        settingsRef.current,
      )
      const baseRemaining =
        prev.status === 'idle'
          ? configuredDurationMs
          : prev.remainingMs > 0
            ? prev.remainingMs
            : configuredDurationMs
      const sessionDurationMs =
        prev.status === 'idle' ? configuredDurationMs : prev.sessionDurationMs

      return {
        ...prev,
        status: 'running',
        remainingMs: baseRemaining,
        targetEndTime: Date.now() + baseRemaining,
        sessionDurationMs,
      }
    })
  }, [])

  const pause = useCallback(() => {
    setTimer((prev) => {
      if (prev.status !== 'running' || !prev.targetEndTime) return prev
      const remaining = Math.max(0, prev.targetEndTime - Date.now())
      return {
        ...prev,
        status: 'paused',
        remainingMs: remaining,
        targetEndTime: null,
      }
    })
  }, [])

  const reset = useCallback(() => {
    setCompletionNotice(null)
    setTimer((prev) => {
      const durationMs = getModeDurationMs(prev.mode, settingsRef.current)
      return {
        ...prev,
        status: 'idle',
        remainingMs: durationMs,
        targetEndTime: null,
        sessionDurationMs: durationMs,
      }
    })
  }, [])

  const setMode = useCallback((nextMode) => {
    setCompletionNotice(null)
    setTimer((prev) => {
      const durationMs = getModeDurationMs(nextMode, settingsRef.current)
      return {
        ...prev,
        mode: nextMode,
        status: 'idle',
        remainingMs: durationMs,
        targetEndTime: null,
        sessionDurationMs: durationMs,
      }
    })
  }, [])

  const setActiveTaskId = useCallback((taskId) => {
    setTimer((prev) => ({
      ...prev,
      activeTaskId: taskId || null,
    }))
  }, [])

  const dismissNotice = useCallback(() => {
    setCompletionNotice(null)
  }, [])

  const idleDurationMs = getModeDurationMs(timer.mode, settings)
  const effectiveRemainingMs =
    timer.status === 'idle' ? idleDurationMs : timer.remainingMs
  const effectiveSessionDurationMs =
    timer.status === 'idle' ? idleDurationMs : timer.sessionDurationMs

  return {
    mode: timer.mode,
    status: timer.status,
    remainingMs: effectiveRemainingMs,
    sessionDurationMs: effectiveSessionDurationMs,
    activeTaskId: timer.activeTaskId,
    completionNotice,
    start,
    pause,
    reset,
    setMode,
    setActiveTaskId,
    dismissNotice,
  }
}
