import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Headphones,
  Pause,
  Play,
  Repeat,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { memo, useId, useState } from 'react'

const WAVE_BARS = [0.45, 0.85, 0.6, 0.95]

export const FocusSoundscapes = memo(function FocusSoundscapes({
  soundscape,
  highlighted = false,
}) {
  const [showAssetsInfo, setShowAssetsInfo] = useState(false)
  const shouldReduceMotion = useReducedMotion()
  const volumeId = useId()
  const headingId = useId()

  const {
    tracks,
    selectedTrack,
    isPlaying,
    isLoading,
    volume,
    muted,
    loop,
    errorMessage,
    togglePlay,
    selectTrack,
    setVolume,
    toggleMute,
    toggleLoop,
  } = soundscape

  const volumePct = muted ? 0 : Math.round(volume * 100)

  return (
    <section
      id="focus-soundscapes"
      className={`card soundscapes-card ${highlighted ? 'card--focus-highlight' : ''}`}
      aria-labelledby={headingId}
    >
      <div className="soundscapes-card__head">
        <div className="soundscapes-card__title-wrap">
          <span className="soundscapes-card__icon" aria-hidden="true">
            <Headphones size={16} />
          </span>
          <div>
            <h2 id={headingId} className="soundscapes-card__title">
              Focus Soundscapes
            </h2>
            <p className="soundscapes-card__subtitle">
              {isPlaying
                ? `Playing · ${selectedTrack.category} (${selectedTrack.title})`
                : isLoading
                  ? `Loading ${selectedTrack.filename}...`
                  : `Selected · ${selectedTrack.category} (Paused)`}
            </p>
          </div>
        </div>

        <div className="soundscapes-card__status-right">
          <div
            className={`sound-wave ${isPlaying ? 'sound-wave--playing' : ''}`}
            aria-hidden="true"
          >
            {WAVE_BARS.map((height, idx) => (
              <span
                key={idx}
                className="sound-wave__bar"
                style={{
                  '--bar-scale': height,
                  '--bar-delay': `${idx * 0.14}s`,
                }}
              />
            ))}
          </div>

          <button
            type="button"
            className="btn btn--ghost btn--xs"
            onClick={() => setShowAssetsInfo((prev) => !prev)}
            aria-expanded={showAssetsInfo}
          >
            <span>Tracks &amp; Licenses</span>
            {showAssetsInfo ? (
              <ChevronUp size={13} aria-hidden="true" />
            ) : (
              <ChevronDown size={13} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div
        className="soundscape-tracks"
        role="group"
        aria-label="Soundscape category"
      >
        {tracks.map((track) => {
          const isSelected = track.id === selectedTrack.id
          return (
            <button
              key={track.id}
              type="button"
              className={`soundscape-pill ${isSelected ? 'soundscape-pill--active' : ''}`}
              onClick={() => selectTrack(track.id)}
              aria-pressed={isSelected}
            >
              {isSelected && isPlaying && (
                <span className="soundscape-pill__dot" aria-hidden="true" />
              )}
              <span>{track.category}</span>
            </button>
          )
        })}
      </div>

      <div className="soundscape-controls">
        <button
          type="button"
          className={`btn btn--sm ${isPlaying ? 'btn--secondary' : 'btn--primary'}`}
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause soundscape' : 'Play soundscape'}
        >
          {isPlaying ? (
            <Pause size={15} aria-hidden="true" />
          ) : (
            <Play size={15} aria-hidden="true" />
          )}
          <span>{isPlaying ? 'Pause' : isLoading ? 'Loading...' : 'Play'}</span>
        </button>

        <div className="soundscape-volume">
          <button
            type="button"
            className="icon-btn icon-btn--sm"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute soundscape' : 'Mute soundscape'}
            aria-pressed={muted}
          >
            {muted || volume === 0 ? (
              <VolumeX size={16} aria-hidden="true" />
            ) : (
              <Volume2 size={16} aria-hidden="true" />
            )}
          </button>

          <label htmlFor={volumeId} className="visually-hidden">
            Soundscape volume
          </label>
          <input
            id={volumeId}
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={muted ? 0 : volume}
            onChange={(e) => setVolume(e.target.value)}
            className="volume-slider"
          />
          <span className="volume-pct mono">{volumePct}%</span>
        </div>

        <button
          type="button"
          className={`icon-btn icon-btn--sm ${loop ? 'icon-btn--accent' : ''}`}
          onClick={toggleLoop}
          aria-label={loop ? 'Disable loop playback' : 'Enable loop playback'}
          aria-pressed={loop}
          title={loop ? 'Loop enabled' : 'Loop disabled'}
        >
          <Repeat size={15} aria-hidden="true" />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {errorMessage && (
          <motion.div
            className="soundscape-notice"
            role="status"
            aria-live="polite"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
          >
            <AlertCircle size={15} className="soundscape-notice__icon" aria-hidden="true" />
            <span>{errorMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {showAssetsInfo && (
          <motion.div
            className="soundscape-assets"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
          >
            <p className="soundscape-assets__intro">
              Place licensed <strong>CC0</strong> or <strong>CC-BY</strong> local audio
              files inside <code>public/audio/</code> using these filenames. Tracks load
              on demand only when played:
            </p>
            <ul className="soundscape-assets__list">
              {tracks.map((track) => (
                <li key={track.id} className="soundscape-assets__item">
                  <span>{track.category}</span>
                  <code className="mono">/audio/{track.filename}</code>
                  <span className="soundscape-assets__license">{track.license}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
})

export default FocusSoundscapes
