import {
  CheckCircle2,
  CircleDashed,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  X,
} from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { memo, useEffect, useId, useMemo } from 'react'
import { formatTimeClock, TIMER_MODES } from '../utils/storage'
import { CustomSelect } from './CustomSelect'

export const PomodoroTimer = memo(function PomodoroTimer({
  mode,
  status,
  remainingMs,
  sessionDurationMs,
  activeTaskId,
  intention,
  oneThingMode,
  tasks,
  settings,
  completionNotice,
  onStart,
  onPause,
  onReset,
  onModeChange,
  onActiveTaskChange,
  onIntentionChange,
  onToggleOneThingMode,
  onDismissNotice,
}) {
  const selectId = useId()
  const intentionId = useId()
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    if (!oneThingMode) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onToggleOneThingMode(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [oneThingMode, onToggleOneThingMode])

  const modeList = [
    { ...TIMER_MODES.focus, minutes: settings.focusMinutes },
    { ...TIMER_MODES.shortBreak, minutes: settings.shortBreakMinutes },
    { ...TIMER_MODES.longBreak, minutes: settings.longBreakMinutes },
  ]

  const isFocus = mode === 'focus'
  const totalMs = Math.max(1, sessionDurationMs)
  const progress = Math.min(1, Math.max(0, 1 - remainingMs / totalMs))

  const radius = oneThingMode ? 124 : 108
  const svgSize = oneThingMode ? 284 : 250
  const center = svgSize / 2
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference * (1 - progress)

  const pendingTasks = tasks.filter((task) => !task.completed)
  const selectedTask = tasks.find((task) => task.id === activeTaskId)

  const taskSelectOptions = useMemo(() => {
    const items = [
      { value: '', label: 'No task selected', icon: Target, tone: 'neutral' },
    ]
    if (selectedTask && selectedTask.completed) {
      items.push({
        value: selectedTask.id,
        label: `${selectedTask.title} (Completed)`,
        icon: CheckCircle2,
        tone: 'low',
      })
    }
    for (const task of pendingTasks) {
      items.push({
        value: task.id,
        label: task.title,
        icon: CircleDashed,
        tone: task.priority,
      })
    }
    return items
  }, [pendingTasks, selectedTask])

  if (oneThingMode) {
    return (
      <motion.section
        className="one-thing-stage"
        aria-label="Distraction-free focus session"
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="one-thing-stage__top">
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => onToggleOneThingMode(false)}
          >
            <Minimize2 size={15} aria-hidden="true" />
            <span>Exit One Thing Mode</span>
          </button>
        </div>

        <div className="one-thing-stage__center">
          {selectedTask && (
            <div className="one-thing-task">
              <Target size={15} aria-hidden="true" />
              <span>{selectedTask.title}</span>
            </div>
          )}

          <div className="one-thing-intention">
            <label htmlFor={intentionId} className="visually-hidden">
              What do you want to accomplish?
            </label>
            <input
              id={intentionId}
              type="text"
              className="one-thing-intention__input"
              placeholder="What do you want to accomplish?"
              value={intention}
              onChange={(e) => onIntentionChange(e.target.value)}
              maxLength={120}
            />
          </div>

          <div className="timer-ring-wrap timer-ring-wrap--hero">
            <svg
              width={svgSize}
              height={svgSize}
              viewBox={`0 0 ${svgSize} ${svgSize}`}
              className="timer-ring"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id="oneThingGradViolet"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="var(--accent-primary)" />
                  <stop offset="100%" stopColor="var(--accent-secondary)" />
                </linearGradient>
                <linearGradient
                  id="oneThingGradCyan"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="var(--accent-secondary)" />
                  <stop offset="100%" stopColor="var(--accent-primary)" />
                </linearGradient>
              </defs>
              <circle
                cx={center}
                cy={center}
                r={radius}
                className="timer-ring__track"
              />
              <motion.circle
                cx={center}
                cy={center}
                r={radius}
                className="timer-ring__progress"
                stroke={
                  isFocus
                    ? 'url(#oneThingGradViolet)'
                    : 'url(#oneThingGradCyan)'
                }
                strokeDasharray={circumference}
                initial={false}
                animate={{ strokeDashoffset }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.35, ease: 'easeOut' }
                }
              />
            </svg>

            <div className="timer-readout">
              <div className="timer-clock timer-clock--hero mono">
                {formatTimeClock(remainingMs)}
              </div>
              <div className="timer-mode-label">
                {TIMER_MODES[mode]?.label ?? 'Focus'}
              </div>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {completionNotice && (
              <motion.div
                className="timer-notice"
                role="status"
                aria-live="polite"
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
              >
                <span>{completionNotice}</span>
                <button
                  type="button"
                  className="icon-btn icon-btn--sm"
                  onClick={onDismissNotice}
                  aria-label="Dismiss session notification"
                >
                  <X size={14} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="timer-controls timer-controls--hero">
            <motion.button
              type="button"
              className="btn btn--primary btn--lg"
              onClick={onStart}
              disabled={status === 'running'}
              whileHover={
                shouldReduceMotion || status === 'running' ? undefined : { y: -1 }
              }
              whileTap={
                shouldReduceMotion || status === 'running'
                  ? undefined
                  : { scale: 0.98 }
              }
            >
              <Play size={17} aria-hidden="true" />
              <span>{status === 'paused' ? 'Resume' : 'Start'}</span>
            </motion.button>

            <motion.button
              type="button"
              className="btn btn--secondary btn--lg"
              onClick={onPause}
              disabled={status !== 'running'}
              whileHover={
                shouldReduceMotion || status !== 'running' ? undefined : { y: -1 }
              }
              whileTap={
                shouldReduceMotion || status !== 'running'
                  ? undefined
                  : { scale: 0.98 }
              }
            >
              <Pause size={17} aria-hidden="true" />
              <span>Pause</span>
            </motion.button>

            <motion.button
              type="button"
              className="btn btn--ghost btn--lg"
              onClick={onReset}
              aria-label="Reset timer"
              whileHover={shouldReduceMotion ? undefined : { y: -1 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
            >
              <RotateCcw size={17} aria-hidden="true" />
              <span>Reset</span>
            </motion.button>
          </div>
        </div>
      </motion.section>
    )
  }

  return (
    <motion.section
      className={`card focus-card ${isFocus ? 'timer-card--focus' : 'timer-card--break'}`}
      aria-labelledby="pomodoro-heading"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="focus-card__header">
        <div>
          <h2 id="pomodoro-heading" className="card-title">
            Focus Session
          </h2>
          <p className="card-subtitle">
            {isFocus
              ? 'Single-task attention, tracked accurately even in the background.'
              : 'Step back and let your mind settle before the next block.'}
          </p>
        </div>

        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => onToggleOneThingMode(true)}
        >
          <Maximize2 size={14} aria-hidden="true" />
          <span>One Thing Mode</span>
        </button>
      </div>

      <AnimatePresence initial={false}>
        {completionNotice && (
          <motion.div
            className="timer-notice"
            role="status"
            aria-live="polite"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
          >
            <span>{completionNotice}</span>
            <button
              type="button"
              className="icon-btn icon-btn--sm"
              onClick={onDismissNotice}
              aria-label="Dismiss session notification"
            >
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="focus-intention-field">
        <label htmlFor={intentionId} className="focus-intention-field__label">
          <Sparkles size={14} aria-hidden="true" />
          <span>What do you want to accomplish?</span>
        </label>
        <input
          id={intentionId}
          type="text"
          className="text-input text-input--intention"
          placeholder="Write your clear intention for this block..."
          value={intention}
          onChange={(e) => onIntentionChange(e.target.value)}
          maxLength={120}
        />
      </div>

      <div className="timer-modes" role="group" aria-label="Timer mode">
        {modeList.map((item) => {
          const isCurrent = mode === item.id
          return (
            <button
              key={item.id}
              type="button"
              className={`mode-pill ${isCurrent ? 'mode-pill--active' : ''} mode-pill--${item.accent}`}
              onClick={() => onModeChange(item.id)}
              aria-pressed={isCurrent}
            >
              <span>{item.label}</span>
              <span className="mode-pill__mins mono">{item.minutes}m</span>
            </button>
          )
        })}
      </div>

      <div className="timer-ring-wrap">
        <svg
          width={svgSize}
          height={svgSize}
          viewBox={`0 0 ${svgSize} ${svgSize}`}
          className="timer-ring"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="timerRingViolet"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="var(--accent-primary)" />
              <stop offset="100%" stopColor="var(--accent-secondary)" />
            </linearGradient>
            <linearGradient
              id="timerRingCyan"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="var(--accent-secondary)" />
              <stop offset="100%" stopColor="var(--accent-primary)" />
            </linearGradient>
          </defs>
          <circle
            cx={center}
            cy={center}
            r={radius}
            className="timer-ring__track"
          />
          <motion.circle
            cx={center}
            cy={center}
            r={radius}
            className="timer-ring__progress"
            stroke={isFocus ? 'url(#timerRingViolet)' : 'url(#timerRingCyan)'}
            strokeDasharray={circumference}
            initial={false}
            animate={{ strokeDashoffset }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { duration: 0.35, ease: 'easeOut' }
            }
          />
        </svg>

        <div className="timer-readout">
          <div className="timer-clock timer-clock--lg mono" aria-live="off">
            {formatTimeClock(remainingMs)}
          </div>
          <div className="timer-mode-label">
            {TIMER_MODES[mode]?.label ?? 'Focus'}
          </div>
        </div>
      </div>

      <div className="timer-controls">
        <motion.button
          type="button"
          className="btn btn--primary"
          onClick={onStart}
          disabled={status === 'running'}
          whileHover={
            shouldReduceMotion || status === 'running' ? undefined : { y: -1 }
          }
          whileTap={
            shouldReduceMotion || status === 'running'
              ? undefined
              : { scale: 0.98 }
          }
        >
          <Play size={16} aria-hidden="true" />
          <span>{status === 'paused' ? 'Resume' : 'Start'}</span>
        </motion.button>

        <motion.button
          type="button"
          className="btn btn--secondary"
          onClick={onPause}
          disabled={status !== 'running'}
          whileHover={
            shouldReduceMotion || status !== 'running' ? undefined : { y: -1 }
          }
          whileTap={
            shouldReduceMotion || status !== 'running'
              ? undefined
              : { scale: 0.98 }
          }
        >
          <Pause size={16} aria-hidden="true" />
          <span>Pause</span>
        </motion.button>

        <motion.button
          type="button"
          className="btn btn--ghost"
          onClick={onReset}
          aria-label="Reset timer"
          whileHover={shouldReduceMotion ? undefined : { y: -1 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
        >
          <RotateCcw size={16} aria-hidden="true" />
          <span>Reset</span>
        </motion.button>
      </div>

      <div className="timer-task-link">
        <label htmlFor={selectId} className="timer-task-link__label">
          <Target size={14} aria-hidden="true" />
          <span>Linked task (optional)</span>
        </label>
        <CustomSelect
          id={selectId}
          ariaLabel="Linked task"
          value={activeTaskId ?? ''}
          onChange={(nextVal) => onActiveTaskChange(nextVal || null)}
          options={taskSelectOptions}
        />
      </div>
    </motion.section>
  )
})

export default PomodoroTimer
