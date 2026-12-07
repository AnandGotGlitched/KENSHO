import {
  BarChart2,
  Check,
  CheckSquare,
  Crosshair,
  Headphones,
  Home,
  Play,
  Timer,
} from 'lucide-react'
import { memo, useId, useState } from 'react'
import { KenshoLogo } from './KenshoLogo'

const PREVIEW_TABS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'focus', label: 'Focus', icon: Timer },
  { id: 'insights', label: 'Insights', icon: BarChart2 },
]

const SAMPLE_TASKS = [
  {
    id: 'p1',
    title: 'Define key priorities for deep work block',
    priority: 'high',
    initialDone: true,
  },
  {
    id: 'p2',
    title: 'Draft architecture notes without notifications',
    priority: 'high',
    initialDone: false,
  },
  {
    id: 'p3',
    title: 'Review completed focus sessions',
    priority: 'medium',
    initialDone: false,
  },
]

const WEEK_BARS = [
  { day: 'Mon', pct: 48 },
  { day: 'Tue', pct: 72 },
  { day: 'Wed', pct: 64 },
  { day: 'Thu', pct: 86 },
  { day: 'Fri', pct: 78 },
  { day: 'Sat', pct: 42 },
  { day: 'Sun', pct: 90 },
]

export const LandingPreview = memo(function LandingPreview({
  onOpenDashboard,
}) {
  const [activeTab, setActiveTab] = useState('home')
  const [completedIds, setCompletedIds] = useState(() => new Set(['p1']))
  const gradId = useId()

  const toggleSampleTask = (id) => {
    setCompletedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const completedCount = completedIds.size
  const remainingCount = SAMPLE_TASKS.length - completedCount
  const progressPct = Math.round((completedCount / SAMPLE_TASKS.length) * 100)

  return (
    <div className="lp-preview-shell" aria-label="Interactive preview of the KENSHŌ workspace">
      <div className="lp-preview-chrome">
        <div className="lp-preview-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="lp-preview-url mono">kensho.app / workspace</div>
        <button
          type="button"
          className="lp-preview-launch"
          onClick={onOpenDashboard}
        >
          Open live app
        </button>
      </div>

      <div className="lp-preview-body">
        <aside className="lp-preview-sidebar" aria-label="Preview workspace sections">
          <KenshoLogo compact />
          <div className="lp-preview-nav" role="tablist" aria-label="Workspace preview tabs">
            {PREVIEW_TABS.map((tab) => {
              const Icon = tab.icon
              const isSelected = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`lp-preview-nav-item ${isSelected ? 'lp-preview-nav-item--active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon size={15} aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>

          <div className="lp-preview-timer-mini">
            <div className="lp-preview-timer-mini__row">
              <span className="lp-preview-dot" aria-hidden="true" />
              <span>Focus</span>
            </div>
            <span className="lp-preview-timer-mini__clock mono">25:00</span>
          </div>
        </aside>

        <div className="lp-preview-canvas">
          {activeTab === 'home' && (
            <div className="lp-preview-pane">
              <div className="lp-preview-hero-card">
                <div className="lp-preview-hero-head">
                  <div>
                    <p className="lp-preview-eyebrow">Today · Sample Workspace</p>
                    <h3 className="lp-preview-heading">
                      Less noise. More clarity.
                    </h3>
                  </div>
                  <button
                    type="button"
                    className="lp-preview-action-pill"
                    onClick={() => setActiveTab('focus')}
                  >
                    <Play size={12} aria-hidden="true" />
                    <span>Focus</span>
                  </button>
                </div>

                <div className="lp-preview-metrics">
                  <div className="lp-preview-metric">
                    <span className="lp-preview-metric__label">Completed</span>
                    <strong className="lp-preview-metric__val mono">
                      {completedCount}
                    </strong>
                  </div>
                  <div className="lp-preview-metric">
                    <span className="lp-preview-metric__label">Remaining</span>
                    <strong className="lp-preview-metric__val mono">
                      {remainingCount}
                    </strong>
                  </div>
                  <div className="lp-preview-metric lp-preview-metric--bar">
                    <div className="lp-preview-metric__row">
                      <span className="lp-preview-metric__label">
                        Priority completion
                      </span>
                      <span className="lp-preview-metric__pct mono">
                        {progressPct}%
                      </span>
                    </div>
                    <div className="lp-preview-bar-track">
                      <div
                        className="lp-preview-bar-fill"
                        style={{ inlineSize: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="lp-preview-task-list">
                {SAMPLE_TASKS.map((item) => {
                  const isDone = completedIds.has(item.id)
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`lp-preview-task ${isDone ? 'lp-preview-task--done' : ''}`}
                      onClick={() => toggleSampleTask(item.id)}
                      aria-pressed={isDone}
                    >
                      <span className="lp-preview-check" aria-hidden="true">
                        {isDone && <Check size={11} />}
                      </span>
                      <span className="lp-preview-task__title">
                        {item.title}
                      </span>
                      <span
                        className={`lp-preview-tag lp-preview-tag--${item.priority}`}
                      >
                        {item.priority}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {activeTab === 'tasks' && (
            <div className="lp-preview-pane">
              <div className="lp-preview-subhead">
                <div>
                  <h3 className="lp-preview-heading">Priority Queue</h3>
                  <p className="lp-preview-subtext">
                    Organize tasks by High, Medium, or Low priority.
                  </p>
                </div>
                <span className="lp-preview-badge">All Priorities</span>
              </div>
              <div className="lp-preview-task-list">
                {SAMPLE_TASKS.map((item) => {
                  const isDone = completedIds.has(item.id)
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`lp-preview-task ${isDone ? 'lp-preview-task--done' : ''}`}
                      onClick={() => toggleSampleTask(item.id)}
                      aria-pressed={isDone}
                    >
                      <span className="lp-preview-check" aria-hidden="true">
                        {isDone && <Check size={11} />}
                      </span>
                      <span className="lp-preview-task__title">
                        {item.title}
                      </span>
                      <span
                        className={`lp-preview-tag lp-preview-tag--${item.priority}`}
                      >
                        {item.priority}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {activeTab === 'focus' && (
            <div className="lp-preview-pane lp-preview-pane--center">
              <div className="lp-preview-focus-top">
                <span className="lp-preview-mode lp-preview-mode--active">
                  Focus
                </span>
                <span className="lp-preview-mode">Short Break</span>
                <span className="lp-preview-mode lp-preview-mode--cyan">
                  <Crosshair size={12} aria-hidden="true" />
                  One Thing Mode
                </span>
              </div>

              <div className="lp-preview-ring-wrap">
                <svg viewBox="0 0 160 160" className="lp-preview-ring" aria-hidden="true">
                  <defs>
                    <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#8B5CF6" />
                      <stop offset="100%" stopColor="#22D3EE" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="80"
                    cy="80"
                    r="66"
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="7"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r="66"
                    fill="none"
                    stroke={`url(#${gradId})`}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray="414.69"
                    strokeDashoffset="96"
                    transform="rotate(-90 80 80)"
                  />
                </svg>
                <div className="lp-preview-ring-center">
                  <span className="lp-preview-clock mono">25:00</span>
                  <span className="lp-preview-intention">
                    Deep work · No distractions
                  </span>
                </div>
              </div>

              <div className="lp-preview-sound-pill">
                <Headphones size={13} aria-hidden="true" />
                <span>Ambient Soundscapes · Ocean, Rain, Lo-fi</span>
              </div>
            </div>
          )}

          {activeTab === 'insights' && (
            <div className="lp-preview-pane">
              <div className="lp-preview-subhead">
                <div>
                  <h3 className="lp-preview-heading">Weekly Rhythm</h3>
                  <p className="lp-preview-subtext">
                    Track focus blocks and completed tasks stored locally.
                  </p>
                </div>
                <span className="lp-preview-badge">7-Day View</span>
              </div>
              <div className="lp-preview-chart" aria-hidden="true">
                {WEEK_BARS.map((bar) => (
                  <div key={bar.day} className="lp-preview-chart-col">
                    <div className="lp-preview-chart-track">
                      <div
                        className="lp-preview-chart-fill"
                        style={{ blockSize: `${bar.pct}%` }}
                      />
                    </div>
                    <span className="lp-preview-chart-label mono">
                      {bar.day}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
})
