import { MotionConfig } from 'motion/react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'
import { FocusSoundscapes } from './components/FocusSoundscapes'
import { HomeView } from './components/HomeView'
import { InsightsView } from './components/InsightsView'
import { PomodoroTimer } from './components/PomodoroTimer'
import { SettingsDialog } from './components/SettingsDialog'
import { Sidebar } from './components/Sidebar'
import { TaskManager } from './components/TaskManager'
import { usePomodoroTimer } from './hooks/usePomodoroTimer'
import { useSoundscapes } from './hooks/useSoundscapes'
import {
  clearAllKenshoStorage,
  createId,
  DEFAULT_SETTINGS,
  getDateKey,
  loadJSON,
  normalizeTasks,
  saveJSON,
  STORAGE_KEYS,
} from './utils/storage'
import {
  applyAtmosphereToDocument,
  loadSavedAtmosphere,
  saveAtmosphere,
} from './utils/themes'

function loadInitialTasks() {
  const data = loadJSON(STORAGE_KEYS.tasks, [])
  return normalizeTasks(data)
}

function loadInitialSessions() {
  const data = loadJSON(STORAGE_KEYS.sessions, [])
  if (!Array.isArray(data)) return []
  return data.filter(
    (s) =>
      s &&
      typeof s === 'object' &&
      typeof s.date === 'string' &&
      Number.isFinite(Number(s.durationMinutes)),
  )
}

function loadInitialSettings() {
  const saved = loadJSON(STORAGE_KEYS.settings, null)
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) {
    return DEFAULT_SETTINGS
  }
  return { ...DEFAULT_SETTINGS, ...saved }
}

function loadInitialIntention() {
  const saved = loadJSON(STORAGE_KEYS.intention, '')
  return typeof saved === 'string' ? saved : ''
}

export function App() {
  const [activeView, setActiveView] = useState('home')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [oneThingMode, setOneThingMode] = useState(false)

  const [tasks, setTasks] = useState(loadInitialTasks)
  const [sessions, setSessions] = useState(loadInitialSessions)
  const [settings, setSettings] = useState(loadInitialSettings)
  const [intention, setIntention] = useState(loadInitialIntention)
  const [savedAtmosphere, setSavedAtmosphere] = useState(loadSavedAtmosphere)
  const [previewAtmosphere, setPreviewAtmosphere] = useState(null)

  const activeAtmosphere = previewAtmosphere ?? savedAtmosphere

  useEffect(() => {
    applyAtmosphereToDocument(activeAtmosphere)
  }, [activeAtmosphere])

  useEffect(() => {
    saveJSON(STORAGE_KEYS.tasks, tasks)
  }, [tasks])

  useEffect(() => {
    saveJSON(STORAGE_KEYS.sessions, sessions)
  }, [sessions])

  useEffect(() => {
    saveJSON(STORAGE_KEYS.settings, settings)
  }, [settings])

  useEffect(() => {
    saveJSON(STORAGE_KEYS.intention, intention)
  }, [intention])

  const handleSessionComplete = useCallback(
    ({ mode, durationMinutes, taskId }) => {
      if (mode !== 'focus') return
      const now = Date.now()
      const newSession = {
        id: createId(),
        mode: 'focus',
        durationMinutes,
        taskId: taskId || null,
        date: getDateKey(new Date(now)),
        completedAt: now,
      }
      setSessions((prev) => [...prev, newSession])
    },
    [],
  )

  const timer = usePomodoroTimer({
    settings,
    onSessionComplete: handleSessionComplete,
  })

  const soundscape = useSoundscapes()

  const handleAddTask = useCallback(({ title, priority }) => {
    const cleanTitle = typeof title === 'string' ? title.trim() : ''
    if (!cleanTitle) return
    const newTask = {
      id: createId(),
      title: cleanTitle,
      priority:
        priority === 'high' || priority === 'medium' || priority === 'low'
          ? priority
          : 'medium',
      completed: false,
      createdAt: Date.now(),
      completedAt: null,
    }
    setTasks((prev) => [newTask, ...prev])
  }, [])

  const handleToggleTask = useCallback(
    (taskId) => {
      setTasks((prev) =>
        prev.map((task) => {
          if (task.id !== taskId) return task
          const nextCompleted = !task.completed
          return {
            ...task,
            completed: nextCompleted,
            completedAt: nextCompleted ? Date.now() : null,
          }
        }),
      )
      if (timer.activeTaskId === taskId) {
        const target = tasks.find((t) => t.id === taskId)
        if (target && !target.completed) {
          timer.setActiveTaskId(null)
        }
      }
    },
    [tasks, timer],
  )

  const handleEditTask = useCallback((taskId, updates) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task
        const nextTitle =
          typeof updates.title === 'string' ? updates.title.trim() : task.title
        if (!nextTitle) return task
        return {
          ...task,
          ...updates,
          title: nextTitle,
        }
      }),
    )
  }, [])

  const handleDeleteTask = useCallback(
    (taskId) => {
      setTasks((prev) => prev.filter((task) => task.id !== taskId))
      if (timer.activeTaskId === taskId) {
        timer.setActiveTaskId(null)
      }
    },
    [timer],
  )

  const handleStartFocusing = useCallback(
    (suggestedTaskId) => {
      if (suggestedTaskId && !timer.activeTaskId) {
        timer.setActiveTaskId(suggestedTaskId)
      }
      setActiveView('focus')
    },
    [timer],
  )

  const handleFocusTaskFromList = useCallback(
    (taskId) => {
      timer.setActiveTaskId(taskId)
      setActiveView('focus')
    },
    [timer],
  )

  const handleNavigate = useCallback((viewId) => {
    setOneThingMode(false)
    setActiveView(viewId)
  }, [])

  const handleViewTasks = useCallback(() => {
    setOneThingMode(false)
    setActiveView('tasks')
  }, [])

  const handleToggleCollapse = useCallback(() => {
    setSidebarCollapsed((prev) => !prev)
  }, [])

  const handleOpenMobile = useCallback(() => {
    setMobileMenuOpen(true)
  }, [])

  const handleCloseMobile = useCallback(() => {
    setMobileMenuOpen(false)
  }, [])

  const handleOpenSettings = useCallback(() => {
    setSettingsOpen(true)
  }, [])

  const handleCloseSettings = useCallback(() => {
    setPreviewAtmosphere(null)
    setSettingsOpen(false)
  }, [])

  const handlePreviewAtmosphere = useCallback((themeId) => {
    setPreviewAtmosphere(themeId)
  }, [])

  const handleApplyAtmosphere = useCallback((themeId) => {
    setSavedAtmosphere(themeId)
    saveAtmosphere(themeId)
    setPreviewAtmosphere(null)
  }, [])

  const handleResetAllData = useCallback(() => {
    clearAllKenshoStorage()
    soundscape.pause()
    setTasks([])
    setSessions([])
    setSettings(DEFAULT_SETTINGS)
    setIntention('')
    timer.setActiveTaskId(null)
    timer.setMode('focus')
  }, [soundscape, timer])

  const todayFocusMinutes = useMemo(() => {
    const todayKey = getDateKey()
    return sessions
      .filter((s) => s.mode === 'focus' && s.date === todayKey)
      .reduce((sum, s) => sum + (Number(s.durationMinutes) || 0), 0)
  }, [sessions])

  const isDistractionFree = activeView === 'focus' && oneThingMode

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`app-shell ${sidebarCollapsed && !isDistractionFree ? 'app-shell--collapsed' : ''} ${isDistractionFree ? 'app-shell--one-thing' : ''}`}
      >
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        {!isDistractionFree && (
          <Sidebar
            activeView={activeView}
            onNavigate={handleNavigate}
            onOpenSettings={handleOpenSettings}
            collapsed={sidebarCollapsed}
            onToggleCollapse={handleToggleCollapse}
            mobileOpen={mobileMenuOpen}
            onOpenMobile={handleOpenMobile}
            onCloseMobile={handleCloseMobile}
            timerStatus={timer.status}
            timerMode={timer.mode}
            remainingMs={timer.remainingMs}
          />
        )}

        <main
          id="main-content"
          className={`main-content ${isDistractionFree ? 'main-content--one-thing' : ''}`}
          tabIndex={-1}
          inert={mobileMenuOpen ? true : undefined}
        >
          <div
            className={`main-container ${isDistractionFree ? 'main-container--one-thing' : ''}`}
          >
            {activeView === 'home' && (
              <HomeView
                userName={settings.userName}
                tasks={tasks}
                todayFocusMinutes={todayFocusMinutes}
                dailyGoalMinutes={settings.dailyGoalMinutes}
                onStartFocusing={handleStartFocusing}
                onToggleTask={handleToggleTask}
                onViewTasks={handleViewTasks}
              />
            )}

            {activeView === 'tasks' && (
              <div className="view-stack">
                <header className="view-header">
                  <div>
                    <h1 className="view-title">Tasks</h1>
                    <p className="view-subtitle">
                      Organize your priorities with clarity.
                    </p>
                  </div>
                </header>
                <TaskManager
                  tasks={tasks}
                  activeTaskId={timer.activeTaskId}
                  onAddTask={handleAddTask}
                  onToggleTask={handleToggleTask}
                  onEditTask={handleEditTask}
                  onDeleteTask={handleDeleteTask}
                  onFocusTask={handleFocusTaskFromList}
                />
              </div>
            )}

            {activeView === 'focus' && (
              <div className="view-stack focus-view-stack">
                {!isDistractionFree && (
                  <header className="view-header">
                    <div>
                      <h1 className="view-title">Focus</h1>
                      <p className="view-subtitle">
                        Set one intention. Enter deep work without noise.
                      </p>
                    </div>
                  </header>
                )}

                <PomodoroTimer
                  mode={timer.mode}
                  status={timer.status}
                  remainingMs={timer.remainingMs}
                  sessionDurationMs={timer.sessionDurationMs}
                  activeTaskId={timer.activeTaskId}
                  intention={intention}
                  oneThingMode={oneThingMode}
                  tasks={tasks}
                  settings={settings}
                  completionNotice={timer.completionNotice}
                  onStart={timer.start}
                  onPause={timer.pause}
                  onReset={timer.reset}
                  onModeChange={timer.setMode}
                  onActiveTaskChange={timer.setActiveTaskId}
                  onIntentionChange={setIntention}
                  onToggleOneThingMode={setOneThingMode}
                  onDismissNotice={timer.dismissNotice}
                />

                {!isDistractionFree && (
                  <FocusSoundscapes soundscape={soundscape} />
                )}
              </div>
            )}

            {activeView === 'insights' && (
              <InsightsView
                tasks={tasks}
                sessions={sessions}
                settings={settings}
              />
            )}
          </div>
        </main>

        <SettingsDialog
          open={settingsOpen}
          settings={settings}
          savedAtmosphere={savedAtmosphere}
          previewAtmosphere={previewAtmosphere}
          onPreviewAtmosphere={handlePreviewAtmosphere}
          onApplyAtmosphere={handleApplyAtmosphere}
          onClose={handleCloseSettings}
          onUpdateSettings={setSettings}
          onResetAllData={handleResetAllData}
        />
      </div>
    </MotionConfig>
  )
}

export default App
