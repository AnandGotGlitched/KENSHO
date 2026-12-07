import {
  BarChart2,
  CheckSquare,
  Home,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Timer,
  X,
} from 'lucide-react'
import { memo, useEffect, useRef } from 'react'
import { formatTimeClock, TIMER_MODES } from '../utils/storage'
import { KenshoLogo } from './KenshoLogo'

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'focus', label: 'Focus', icon: Timer },
  { id: 'insights', label: 'Insights', icon: BarChart2 },
]

export const Sidebar = memo(function Sidebar({
  activeView,
  onNavigate,
  onOpenSettings,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onOpenMobile,
  onCloseMobile,
  timerStatus,
  timerMode,
  remainingMs,
}) {
  const hamburgerRef = useRef(null)
  const closeBtnRef = useRef(null)
  const wasMobileOpenRef = useRef(false)

  useEffect(() => {
    if (mobileOpen && !wasMobileOpenRef.current) {
      closeBtnRef.current?.focus()
    } else if (!mobileOpen && wasMobileOpenRef.current) {
      hamburgerRef.current?.focus()
    }
    wasMobileOpenRef.current = mobileOpen
  }, [mobileOpen])

  useEffect(() => {
    if (!mobileOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCloseMobile()
      }
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileOpen, onCloseMobile])

  const handleSelect = (viewId) => {
    onNavigate(viewId)
    onCloseMobile()
  }

  const modeLabel = TIMER_MODES[timerMode]?.label ?? 'Focus'
  const clockLabel = formatTimeClock(remainingMs)

  return (
    <>
      <header className="mobile-header">
        <div className="mobile-header__left">
          <button
            ref={hamburgerRef}
            type="button"
            className="icon-btn"
            onClick={onOpenMobile}
            aria-expanded={mobileOpen}
            aria-controls="kensho-sidebar"
            aria-label="Open navigation menu"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
          <KenshoLogo compact />
        </div>
        <div className="mobile-header__actions">
          {timerStatus !== 'idle' && (
            <button
              type="button"
              className="mobile-timer-pill"
              onClick={() => handleSelect('focus')}
              aria-label={`Open ${modeLabel} timer, ${clockLabel} remaining`}
            >
              <span
                className={`status-dot ${timerStatus === 'running' ? 'status-dot--pulse' : ''}`}
                aria-hidden="true"
              />
              <span className="mono">{clockLabel}</span>
            </button>
          )}
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenSettings}
            aria-label="Open settings"
          >
            <Settings size={18} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div
        className={`sidebar-backdrop ${mobileOpen ? 'sidebar-backdrop--open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside
        id="kensho-sidebar"
        className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''} ${mobileOpen ? 'sidebar--open' : ''}`}
      >
        <div className="sidebar__top">
          <KenshoLogo showTagline />

          <button
            type="button"
            className="icon-btn sidebar__collapse-btn"
            onClick={onToggleCollapse}
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            data-tooltip={collapsed ? 'Expand' : undefined}
          >
            {collapsed ? (
              <PanelLeftOpen size={18} aria-hidden="true" />
            ) : (
              <PanelLeftClose size={18} aria-hidden="true" />
            )}
          </button>

          <button
            ref={closeBtnRef}
            type="button"
            className="icon-btn sidebar__close-btn"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav className="sidebar__nav" aria-label="Primary">
          <ul className="nav-list">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = activeView === item.id
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`nav-item ${isActive ? 'nav-item--active' : ''}`}
                    onClick={() => handleSelect(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    aria-label={item.label}
                    title={collapsed ? item.label : undefined}
                    data-tooltip={collapsed ? item.label : undefined}
                  >
                    <Icon size={18} className="nav-item__icon" aria-hidden="true" />
                    <span className="nav-item__label">{item.label}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="sidebar__footer">
          {timerStatus !== 'idle' && (
            <button
              type="button"
              className={`sidebar-timer-card ${timerStatus === 'running' ? 'sidebar-timer-card--running' : ''}`}
              onClick={() => handleSelect('focus')}
              aria-label={`Open ${modeLabel} timer, ${clockLabel} remaining`}
              title={collapsed ? `${modeLabel}: ${clockLabel}` : undefined}
              data-tooltip={collapsed ? `${modeLabel} · ${clockLabel}` : undefined}
            >
              <div className="sidebar-timer-card__compact">
                <span
                  className={`status-dot ${timerStatus === 'running' ? 'status-dot--pulse' : ''}`}
                  aria-hidden="true"
                />
                <span className="sidebar-timer-card__clock-sm mono">
                  {clockLabel}
                </span>
              </div>
              <div className="sidebar-timer-card__full">
                <div className="sidebar-timer-card__row">
                  <span className="sidebar-timer-card__label">
                    <span
                      className={`status-dot ${timerStatus === 'running' ? 'status-dot--pulse' : ''}`}
                      aria-hidden="true"
                    />
                    {modeLabel}
                  </span>
                  <span className="sidebar-timer-card__state">
                    {timerStatus === 'running' ? 'Active' : 'Paused'}
                  </span>
                </div>
                <div className="sidebar-timer-card__clock mono">
                  {clockLabel}
                </div>
              </div>
            </button>
          )}

          <div className="sidebar__utility">
            <span className="sidebar__motto">Less noise. More clarity.</span>
            <button
              type="button"
              className="icon-btn sidebar__settings-btn"
              onClick={() => {
                onCloseMobile()
                onOpenSettings()
              }}
              aria-label="Open settings"
              title="Settings"
              data-tooltip={collapsed ? 'Settings' : undefined}
            >
              <Settings size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
})
