export const STORAGE_KEYS = {
  tasks: 'kensho_tasks_v1',
  sessions: 'kensho_sessions_v1',
  settings: 'kensho_settings_v1',
  timer: 'kensho_timer_v1',
  intention: 'kensho_intention_v1',
  soundscape: 'kensho_soundscape_v1',
}

export const DEFAULT_SETTINGS = {
  userName: '',
  dailyGoalMinutes: 120,
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  soundEnabled: true,
  autoStartBreaks: false,
}

export const TIMER_MODES = {
  focus: { id: 'focus', label: 'Focus', accent: 'violet' },
  shortBreak: { id: 'shortBreak', label: 'Short Break', accent: 'cyan' },
  longBreak: { id: 'longBreak', label: 'Long Break', accent: 'cyan' },
}

export function loadJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

export function saveJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota or private-browsing errors cleanly
  }
}

export function clearAllKenshoStorage() {
  try {
    Object.values(STORAGE_KEYS).forEach((key) => {
      window.localStorage.removeItem(key)
    })
  } catch {
    // Ignore storage errors
  }
}

export function getDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getModeDurationMs(mode, settings) {
  const safeSettings = { ...DEFAULT_SETTINGS, ...settings }
  if (mode === 'shortBreak') {
    return Math.max(1, Number(safeSettings.shortBreakMinutes) || 5) * 60 * 1000
  }
  if (mode === 'longBreak') {
    return Math.max(1, Number(safeSettings.longBreakMinutes) || 15) * 60 * 1000
  }
  return Math.max(1, Number(safeSettings.focusMinutes) || 25) * 60 * 1000
}

export function getGreeting(date = new Date()) {
  const hour = date.getHours()
  if (hour >= 5 && hour < 12) return 'Good morning'
  if (hour >= 12 && hour < 17) return 'Good afternoon'
  if (hour >= 17 && hour < 22) return 'Good evening'
  return 'Late night'
}

export function getGreetingMessage(date = new Date()) {
  const hour = date.getHours()
  if (hour >= 5 && hour < 12) {
    return "Good morning. Let's make today count."
  }
  if (hour >= 12 && hour < 17) {
    return "Hey, welcome back. What's next?"
  }
  if (hour >= 17 && hour < 22) {
    return "Good evening. Let's wrap up strong."
  }
  return "Still up? Let's keep things focused."
}

export function formatLongDate(date = new Date()) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export function getMotivationalMessage({
  todayFocusMinutes,
  dailyGoalMinutes,
  completedTasksCount,
  totalTasksCount,
}) {
  if (dailyGoalMinutes > 0 && todayFocusMinutes >= dailyGoalMinutes) {
    return 'Daily focus target reached. Guard your clarity and finish strong.'
  }
  if (totalTasksCount > 0 && completedTasksCount === totalTasksCount) {
    return 'Every planned task is complete. Take a breath or set your next intention.'
  }
  if (todayFocusMinutes > 0 || completedTasksCount > 0) {
    return 'Steady cadence builds momentum. Stay present inside one block at a time.'
  }
  return 'Silence the noise. Pick your highest-leverage task and begin a focus block.'
}

export function formatTimeClock(ms) {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function createId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

const VALID_PRIORITIES = new Set(['high', 'medium', 'low'])

export function normalizeTasks(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .filter((item) => item && typeof item.title === 'string' && item.title.trim())
    .map((item) => ({
      id: typeof item.id === 'string' && item.id ? item.id : createId(),
      title: item.title.trim(),
      priority: VALID_PRIORITIES.has(item.priority) ? item.priority : 'medium',
      completed: Boolean(item.completed),
      createdAt:
        typeof item.createdAt === 'number' && Number.isFinite(item.createdAt)
          ? item.createdAt
          : Date.now(),
      completedAt:
        typeof item.completedAt === 'number' && Number.isFinite(item.completedAt)
          ? item.completedAt
          : null,
    }))
}

export function formatTaskDate(timestamp) {
  if (typeof timestamp !== 'number' || !Number.isFinite(timestamp)) return ''
  const date = new Date(timestamp)
  const todayKey = getDateKey(new Date())
  const taskKey = getDateKey(date)
  const timeStr = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)

  if (taskKey === todayKey) {
    return `Today, ${timeStr}`
  }
  const dateStr = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
  }).format(date)
  return `${dateStr}, ${timeStr}`
}
