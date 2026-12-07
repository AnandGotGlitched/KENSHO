import {
  Check,
  Eye,
  Palette,
  RotateCcw,
  Sliders,
  Trash2,
  X,
} from 'lucide-react'
import { memo, useEffect, useId, useRef, useState } from 'react'
import { DEFAULT_SETTINGS } from '../utils/storage'
import { ATMOSPHERES } from '../utils/themes'

export const SettingsDialog = memo(function SettingsDialog({
  open,
  settings,
  savedAtmosphere,
  previewAtmosphere,
  onPreviewAtmosphere,
  onApplyAtmosphere,
  onClose,
  onUpdateSettings,
  onResetAllData,
}) {
  const [activeTab, setActiveTab] = useState('general')
  const [formState, setFormState] = useState({
    userName: settings.userName ?? '',
    dailyGoalMinutes: String(settings.dailyGoalMinutes ?? 120),
    focusMinutes: String(settings.focusMinutes ?? 25),
    shortBreakMinutes: String(settings.shortBreakMinutes ?? 5),
    longBreakMinutes: String(settings.longBreakMinutes ?? 15),
    soundEnabled: Boolean(settings.soundEnabled),
    autoStartBreaks: Boolean(settings.autoStartBreaks),
  })
  const [savedFeedback, setSavedFeedback] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  const dialogRef = useRef(null)
  const feedbackTimerRef = useRef(null)
  const titleId = useId()
  const generalTabId = useId()
  const appearanceTabId = useId()
  const generalPanelId = useId()
  const appearancePanelId = useId()
  const nameId = useId()
  const goalId = useId()
  const focusId = useId()
  const shortBreakId = useId()
  const longBreakId = useId()
  const soundId = useId()
  const autoStartId = useId()

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current)
      }
    }
  }, [])

  const triggerSavedFeedback = () => {
    setSavedFeedback(true)
    if (feedbackTimerRef.current) {
      window.clearTimeout(feedbackTimerRef.current)
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setSavedFeedback(false)
    }, 2200)
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  const clampInt = (val, min, max, fallback) => {
    const parsed = Number.parseInt(val, 10)
    if (Number.isNaN(parsed)) return fallback
    return Math.min(max, Math.max(min, parsed))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const nextSettings = {
      userName: formState.userName.trim(),
      dailyGoalMinutes: clampInt(formState.dailyGoalMinutes, 5, 720, 120),
      focusMinutes: clampInt(formState.focusMinutes, 1, 120, 25),
      shortBreakMinutes: clampInt(formState.shortBreakMinutes, 1, 60, 5),
      longBreakMinutes: clampInt(formState.longBreakMinutes, 1, 90, 15),
      soundEnabled: formState.soundEnabled,
      autoStartBreaks: formState.autoStartBreaks,
    }
    setFormState({
      ...nextSettings,
      dailyGoalMinutes: String(nextSettings.dailyGoalMinutes),
      focusMinutes: String(nextSettings.focusMinutes),
      shortBreakMinutes: String(nextSettings.shortBreakMinutes),
      longBreakMinutes: String(nextSettings.longBreakMinutes),
    })
    onUpdateSettings(nextSettings)
    triggerSavedFeedback()
  }

  const handleRestoreDefaults = () => {
    setFormState({
      userName: formState.userName,
      dailyGoalMinutes: String(DEFAULT_SETTINGS.dailyGoalMinutes),
      focusMinutes: String(DEFAULT_SETTINGS.focusMinutes),
      shortBreakMinutes: String(DEFAULT_SETTINGS.shortBreakMinutes),
      longBreakMinutes: String(DEFAULT_SETTINGS.longBreakMinutes),
      soundEnabled: DEFAULT_SETTINGS.soundEnabled,
      autoStartBreaks: DEFAULT_SETTINGS.autoStartBreaks,
    })
    onUpdateSettings({
      ...DEFAULT_SETTINGS,
      userName: formState.userName.trim(),
    })
    triggerSavedFeedback()
  }

  const handleResetEverything = () => {
    onResetAllData()
    setFormState({
      userName: '',
      dailyGoalMinutes: String(DEFAULT_SETTINGS.dailyGoalMinutes),
      focusMinutes: String(DEFAULT_SETTINGS.focusMinutes),
      shortBreakMinutes: String(DEFAULT_SETTINGS.shortBreakMinutes),
      longBreakMinutes: String(DEFAULT_SETTINGS.longBreakMinutes),
      soundEnabled: DEFAULT_SETTINGS.soundEnabled,
      autoStartBreaks: DEFAULT_SETTINGS.autoStartBreaks,
    })
    setConfirmReset(false)
    onClose()
  }

  const previewThemeObj = previewAtmosphere
    ? ATMOSPHERES.find((t) => t.id === previewAtmosphere)
    : null

  return (
    <dialog
      ref={dialogRef}
      className="kensho-dialog kensho-dialog--settings"
      aria-labelledby={titleId}
      onClose={() => {
        setConfirmReset(false)
        onClose()
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose()
        }
      }}
    >
      <div className="kensho-dialog__body">
        <div className="kensho-dialog__head">
          <div>
            <h2 id={titleId} className="kensho-dialog__title">
              Settings
            </h2>
            <p className="kensho-dialog__desc">
              Configure your focus intervals, daily target, and visual atmosphere.
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close settings"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="settings-tabs" role="tablist" aria-label="Settings sections">
          <button
            id={generalTabId}
            type="button"
            role="tab"
            aria-selected={activeTab === 'general'}
            aria-controls={generalPanelId}
            className={`settings-tab ${activeTab === 'general' ? 'settings-tab--active' : ''}`}
            onClick={() => setActiveTab('general')}
          >
            <Sliders size={15} aria-hidden="true" />
            <span>General</span>
          </button>
          <button
            id={appearanceTabId}
            type="button"
            role="tab"
            aria-selected={activeTab === 'appearance'}
            aria-controls={appearancePanelId}
            className={`settings-tab ${activeTab === 'appearance' ? 'settings-tab--active' : ''}`}
            onClick={() => setActiveTab('appearance')}
          >
            <Palette size={15} aria-hidden="true" />
            <span>Appearance</span>
          </button>
        </div>

        {activeTab === 'general' && (
          <div
            id={generalPanelId}
            role="tabpanel"
            aria-labelledby={generalTabId}
          >
            <form className="settings-modal-form" onSubmit={handleSubmit}>
              <div className="form-fields">
                <div className="form-field">
                  <label htmlFor={nameId} className="form-label">
                    Display name
                  </label>
                  <input
                    id={nameId}
                    type="text"
                    className="text-input"
                    placeholder="Optional"
                    maxLength={40}
                    value={formState.userName}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, userName: e.target.value }))
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor={goalId} className="form-label">
                    Daily focus goal (min)
                  </label>
                  <input
                    id={goalId}
                    type="number"
                    min={5}
                    max={720}
                    step={5}
                    className="text-input"
                    value={formState.dailyGoalMinutes}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        dailyGoalMinutes: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="form-fields form-fields--three">
                <div className="form-field">
                  <label htmlFor={focusId} className="form-label">
                    Focus (min)
                  </label>
                  <input
                    id={focusId}
                    type="number"
                    min={1}
                    max={120}
                    className="text-input"
                    value={formState.focusMinutes}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        focusMinutes: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor={shortBreakId} className="form-label">
                    Short break
                  </label>
                  <input
                    id={shortBreakId}
                    type="number"
                    min={1}
                    max={60}
                    className="text-input"
                    value={formState.shortBreakMinutes}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        shortBreakMinutes: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor={longBreakId} className="form-label">
                    Long break
                  </label>
                  <input
                    id={longBreakId}
                    type="number"
                    min={1}
                    max={90}
                    className="text-input"
                    value={formState.longBreakMinutes}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        longBreakMinutes: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="toggle-list">
                <div className="toggle-row">
                  <div>
                    <label htmlFor={soundId} className="toggle-row__label">
                      Completion chime
                    </label>
                    <p className="toggle-row__desc">
                      Play a gentle chime when a block completes.
                    </p>
                  </div>
                  <input
                    id={soundId}
                    type="checkbox"
                    className="toggle-checkbox"
                    checked={formState.soundEnabled}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        soundEnabled: e.target.checked,
                      }))
                    }
                  />
                </div>

                <div className="toggle-row">
                  <div>
                    <label htmlFor={autoStartId} className="toggle-row__label">
                      Auto-start breaks
                    </label>
                    <p className="toggle-row__desc">
                      Start short break automatically after focus.
                    </p>
                  </div>
                  <input
                    id={autoStartId}
                    type="checkbox"
                    className="toggle-checkbox"
                    checked={formState.autoStartBreaks}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        autoStartBreaks: e.target.checked,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="settings-actions">
                <div className="settings-actions__left">
                  <button type="submit" className="btn btn--primary btn--sm">
                    <Check size={15} aria-hidden="true" />
                    <span>Save</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={handleRestoreDefaults}
                  >
                    <RotateCcw size={14} aria-hidden="true" />
                    <span>Defaults</span>
                  </button>
                  {savedFeedback && (
                    <span
                      className="save-feedback"
                      role="status"
                      aria-live="polite"
                    >
                      Saved
                    </span>
                  )}
                </div>

                {!confirmReset ? (
                  <button
                    type="button"
                    className="btn btn--danger btn--sm"
                    onClick={() => setConfirmReset(true)}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    <span>Reset Data</span>
                  </button>
                ) : (
                  <div className="reset-confirm-inline">
                    <button
                      type="button"
                      className="btn btn--danger btn--sm"
                      onClick={handleResetEverything}
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => setConfirmReset(false)}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </form>
          </div>
        )}

        {activeTab === 'appearance' && (
          <div
            id={appearancePanelId}
            role="tabpanel"
            aria-labelledby={appearanceTabId}
            className="atmospheres-panel"
          >
            <div className="atmospheres-panel__header">
              <div>
                <h3 className="atmospheres-panel__title">Atmospheres</h3>
                <p className="atmospheres-panel__subtitle">
                  Preview any theme live or apply it to save across sessions.
                </p>
              </div>
            </div>

            {previewThemeObj && previewThemeObj.id !== savedAtmosphere && (
              <div className="atmosphere-preview-banner" role="status">
                <span>
                  Previewing <strong>{previewThemeObj.name}</strong>. Apply to save
                  or close to revert.
                </span>
                <button
                  type="button"
                  className="btn btn--ghost btn--xs"
                  onClick={() => onPreviewAtmosphere(null)}
                >
                  Revert
                </button>
              </div>
            )}

            <div className="atmospheres-grid">
              {ATMOSPHERES.map((theme) => {
                const isActive = savedAtmosphere === theme.id
                const isPreviewing = previewAtmosphere === theme.id
                return (
                  <article
                    key={theme.id}
                    className={`atmosphere-card ${isActive ? 'atmosphere-card--active' : ''} ${isPreviewing ? 'atmosphere-card--previewing' : ''}`}
                  >
                    <div className="atmosphere-card__top">
                      <div
                        className="atmosphere-swatches"
                        aria-hidden="true"
                      >
                        {theme.swatches.map((color, idx) => (
                          <span
                            key={idx}
                            className="atmosphere-swatch"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>

                      {isPreviewing ? (
                        <span className="atmosphere-badge atmosphere-badge--preview">
                          Previewing
                        </span>
                      ) : isActive ? (
                        <span className="atmosphere-badge atmosphere-badge--active">
                          Active
                        </span>
                      ) : null}
                    </div>

                    <div className="atmosphere-card__body">
                      <div className="atmosphere-card__heading">
                        <h4 className="atmosphere-card__name">{theme.name}</h4>
                        <span className="atmosphere-card__tagline">
                          {theme.tagline}
                        </span>
                      </div>
                      <p className="atmosphere-card__desc">
                        {theme.description}
                      </p>
                    </div>

                    <div className="atmosphere-card__actions">
                      <button
                        type="button"
                        className={`btn btn--ghost btn--xs ${isPreviewing ? 'btn--preview-active' : ''}`}
                        onClick={() =>
                          onPreviewAtmosphere(isPreviewing ? null : theme.id)
                        }
                        aria-pressed={isPreviewing}
                      >
                        <Eye size={13} aria-hidden="true" />
                        <span>{isPreviewing ? 'Stop Preview' : 'Preview'}</span>
                      </button>

                      <button
                        type="button"
                        className="btn btn--primary btn--xs"
                        onClick={() => onApplyAtmosphere(theme.id)}
                        disabled={isActive && !isPreviewing}
                      >
                        <Check size={13} aria-hidden="true" />
                        <span>{isActive && !isPreviewing ? 'Applied' : 'Apply'}</span>
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </dialog>
  )
})

export default SettingsDialog
