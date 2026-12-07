import { ArrowRight, CircleDashed, Play } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { memo, useEffect, useMemo, useState } from 'react'
import {
  formatLongDate,
  getGreeting,
  getGreetingMessage,
} from '../utils/storage'
import { AnimatedNumber } from './AnimatedNumber'

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 }

export const HomeView = memo(function HomeView({
  userName,
  tasks,
  todayFocusMinutes,
  dailyGoalMinutes,
  highlightDailyGoal = false,
  onStartFocusing,
  onToggleTask,
  onViewTasks,
}) {
  const [now, setNow] = useState(() => new Date())
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    const refreshTime = () => setNow(new Date())
    const intervalId = window.setInterval(refreshTime, 30_000)
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshTime()
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [])

  const greeting = getGreeting(now)
  const greetingMessage = getGreetingMessage(now)
  const trimmedName = userName?.trim()
  const headingText = trimmedName ? `${greeting}, ${trimmedName}` : greeting
  const dateText = formatLongDate(now)

  const { completedCount, remainingCount, importantTasks } = useMemo(() => {
    let completed = 0
    const pending = []
    for (const task of tasks) {
      if (task.completed) completed += 1
      else pending.push(task)
    }
    pending.sort((a, b) => {
      const rankDiff =
        (PRIORITY_ORDER[a.priority] ?? 1) - (PRIORITY_ORDER[b.priority] ?? 1)
      if (rankDiff !== 0) return rankDiff
      return (b.createdAt ?? 0) - (a.createdAt ?? 0)
    })
    return {
      completedCount: completed,
      remainingCount: pending.length,
      importantTasks: pending.slice(0, 5),
    }
  }, [tasks])

  const safeGoal = Math.max(1, Number(dailyGoalMinutes) || 120)
  const focusProgressPct = Math.min(
    100,
    Math.round((todayFocusMinutes / safeGoal) * 100),
  )

  return (
    <div className="home-layout">
      <motion.section
        className="card home-hero"
        aria-labelledby="home-greeting"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="home-hero__top">
          <div>
            <p className="home-hero__date">{dateText}</p>
            <h1 id="home-greeting" className="home-hero__title">
              {headingText}
            </h1>
            <p className="home-hero__subtitle">{greetingMessage}</p>
          </div>

          <motion.button
            type="button"
            className="btn btn--primary btn--lg"
            onClick={() => onStartFocusing(importantTasks[0]?.id ?? null)}
            whileHover={shouldReduceMotion ? undefined : { y: -1 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
            transition={{ duration: 0.14 }}
          >
            <Play size={17} aria-hidden="true" />
            <span>Start Focusing</span>
          </motion.button>
        </div>

        <div className="home-summary">
          <div className="home-metric">
            <span className="home-metric__label">Completed tasks</span>
            <span className="home-metric__value">
              <AnimatedNumber value={completedCount} />
            </span>
          </div>

          <div className="home-metric">
            <span className="home-metric__label">Remaining tasks</span>
            <span className="home-metric__value">
              <AnimatedNumber value={remainingCount} />
            </span>
          </div>

          <div
            id="home-daily-goal"
            className={`home-metric home-metric--progress ${highlightDailyGoal ? 'home-metric--highlight' : ''}`}
          >
            <div className="home-metric__progress-head">
              <span className="home-metric__label">Today&apos;s focus</span>
              <span className="home-metric__value-sm mono">
                <AnimatedNumber value={todayFocusMinutes} /> / {safeGoal} min (
                {focusProgressPct}%)
              </span>
            </div>
            <div
              className="progress-track progress-track--sm"
              role="progressbar"
              aria-label="Today's focus progress"
              aria-valuenow={Math.min(todayFocusMinutes, safeGoal)}
              aria-valuemin={0}
              aria-valuemax={safeGoal}
            >
              <motion.div
                className="progress-fill"
                initial={false}
                animate={{ width: `${focusProgressPct}%` }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        </div>
      </motion.section>

      <motion.section
        className="card home-tasks"
        aria-labelledby="home-tasks-heading"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.26, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="card-header">
          <div>
            <h2 id="home-tasks-heading" className="card-title">
              Today&apos;s Important Tasks
            </h2>
            <p className="card-subtitle">
              {remainingCount === 0
                ? 'Your slate is clear.'
                : `Top ${importantTasks.length} of ${remainingCount} remaining`}
            </p>
          </div>

          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={onViewTasks}
          >
            <span>All tasks</span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>

        {importantTasks.length === 0 ? (
          <div className="empty-state empty-state--compact">
            <CircleDashed
              size={24}
              className="empty-state__icon"
              aria-hidden="true"
            />
            <p className="empty-state__title">No pending tasks</p>
            <p className="empty-state__desc">
              Add a task on the Tasks page when you are ready to plan your next step.
            </p>
            <button
              type="button"
              className="btn btn--secondary btn--sm empty-state__btn"
              onClick={onViewTasks}
            >
              Go to Tasks
            </button>
          </div>
        ) : (
          <ul className="home-task-list">
            {importantTasks.map((task) => (
              <li key={task.id} className="home-task-item">
                <label className="home-task-item__label">
                  <input
                    type="checkbox"
                    className="task-checkbox"
                    checked={task.completed}
                    onChange={() => onToggleTask(task.id)}
                  />
                  <span className="home-task-item__title">{task.title}</span>
                </label>
                <span
                  className={`priority-badge priority-badge--${task.priority}`}
                >
                  {task.priority.charAt(0).toUpperCase() +
                    task.priority.slice(1)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </motion.section>
    </div>
  )
})
