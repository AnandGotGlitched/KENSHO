import { CheckCircle2, Clock, Flame } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { memo, useMemo } from 'react'
import { getDateKey } from '../utils/storage'
import { AnimatedNumber } from './AnimatedNumber'

function getLast7Days() {
  const days = []
  const now = new Date()
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(now)
    d.setDate(now.getDate() - offset)
    days.push({
      key: getDateKey(d),
      shortLabel: new Intl.DateTimeFormat(undefined, {
        weekday: 'short',
      }).format(d),
      fullLabel: new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
      }).format(d),
    })
  }
  return days
}

export const InsightsView = memo(function InsightsView({
  tasks,
  sessions,
  settings,
}) {
  const shouldReduceMotion = useReducedMotion()
  const todayKey = getDateKey()

  const { completedTasksCount, focusSessionCount, totalFocusMinutes, last7Days, maxChartMinutes } =
    useMemo(() => {
      const completedTasks = tasks.filter((t) => t.completed).length
      const focusSessions = sessions.filter((s) => s.mode === 'focus')
      const totalMins = focusSessions.reduce(
        (sum, s) => sum + (Number(s.durationMinutes) || 0),
        0,
      )

      const minutesByDate = new Map()
      for (const s of focusSessions) {
        minutesByDate.set(
          s.date,
          (minutesByDate.get(s.date) ?? 0) + (Number(s.durationMinutes) || 0),
        )
      }

      const days = getLast7Days().map((day) => ({
        ...day,
        minutes: minutesByDate.get(day.key) ?? 0,
      }))

      const maxMins = Math.max(
        Number(settings.dailyGoalMinutes) || 120,
        ...days.map((d) => d.minutes),
        30,
      )

      return {
        completedTasksCount: completedTasks,
        focusSessionCount: focusSessions.length,
        totalFocusMinutes: totalMins,
        last7Days: days,
        maxChartMinutes: maxMins,
      }
    }, [tasks, sessions, settings.dailyGoalMinutes])

  return (
    <div className="view-stack">
      <header className="view-header">
        <div>
          <h1 className="view-title">Insights</h1>
          <p className="view-subtitle">
            Simple reflections from your actual focus blocks and completed tasks.
          </p>
        </div>
      </header>

      <section className="insights-metrics" aria-label="Focus summary">
        <motion.article
          className="card insight-card"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
        >
          <div className="insight-card__head">
            <span className="insight-card__label">Total focus minutes</span>
            <Clock size={17} className="insight-card__icon" aria-hidden="true" />
          </div>
          <div className="insight-card__value">
            <AnimatedNumber value={totalFocusMinutes} suffix="m" />
          </div>
        </motion.article>

        <motion.article
          className="card insight-card"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, delay: 0.04 }}
        >
          <div className="insight-card__head">
            <span className="insight-card__label">Completed focus sessions</span>
            <Flame
              size={17}
              className="insight-card__icon insight-card__icon--cyan"
              aria-hidden="true"
            />
          </div>
          <div className="insight-card__value">
            <AnimatedNumber value={focusSessionCount} />
          </div>
        </motion.article>

        <motion.article
          className="card insight-card"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, delay: 0.08 }}
        >
          <div className="insight-card__head">
            <span className="insight-card__label">Tasks completed</span>
            <CheckCircle2
              size={17}
              className="insight-card__icon"
              aria-hidden="true"
            />
          </div>
          <div className="insight-card__value">
            <AnimatedNumber value={completedTasksCount} />
          </div>
        </motion.article>
      </section>

      <motion.section
        className="card"
        aria-labelledby="weekly-focus-heading"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, delay: 0.08 }}
      >
        <div className="card-header">
          <div>
            <h2 id="weekly-focus-heading" className="card-title">
              Weekly Focus
            </h2>
            <p className="card-subtitle">
              Focus minutes recorded over the last 7 days
            </p>
          </div>
        </div>

        <div className="bar-chart" role="list" aria-label="Weekly focus minutes">
          {last7Days.map((day) => {
            const heightPct = Math.round((day.minutes / maxChartMinutes) * 100)
            const isToday = day.key === todayKey
            const targetHeight = `${Math.max(day.minutes > 0 ? 8 : 2, heightPct)}%`
            return (
              <div key={day.key} className="bar-chart__col" role="listitem">
                <span className="bar-chart__value mono">
                  {day.minutes > 0 ? `${day.minutes}m` : '0'}
                </span>
                <div className="bar-chart__track">
                  <motion.div
                    className={`bar-chart__bar ${isToday ? 'bar-chart__bar--today' : ''}`}
                    initial={shouldReduceMotion ? false : { height: '0%' }}
                    animate={{ height: targetHeight }}
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    title={`${day.fullLabel}: ${day.minutes} minutes`}
                  />
                </div>
                <span
                  className={`bar-chart__label ${isToday ? 'bar-chart__label--today' : ''}`}
                >
                  {day.shortLabel}
                </span>
              </div>
            )
          })}
        </div>
      </motion.section>
    </div>
  )
})

export default InsightsView
