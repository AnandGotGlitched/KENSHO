import { useCallback, useEffect, useRef, useState } from 'react'
import { SOUNDSCAPE_TRACKS } from '../utils/soundscapes'
import { loadJSON, saveJSON, STORAGE_KEYS } from '../utils/storage'

const DEFAULT_PREFS = {
  trackId: SOUNDSCAPE_TRACKS[0].id,
  volume: 0.65,
  muted: false,
  loop: true,
}

function loadSoundscapePrefs() {
  const saved = loadJSON(STORAGE_KEYS.soundscape, null)
  if (!saved || typeof saved !== 'object') return DEFAULT_PREFS

  const validTrack = SOUNDSCAPE_TRACKS.some((t) => t.id === saved.trackId)
  const rawVolume = Number(saved.volume)

  return {
    trackId: validTrack ? saved.trackId : DEFAULT_PREFS.trackId,
    volume:
      Number.isFinite(rawVolume) && rawVolume >= 0 && rawVolume <= 1
        ? rawVolume
        : DEFAULT_PREFS.volume,
    muted: Boolean(saved.muted),
    loop: saved.loop === undefined ? true : Boolean(saved.loop),
  }
}

export function useSoundscapes() {
  const [prefs, setPrefs] = useState(loadSoundscapePrefs)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const audioRef = useRef(null)
  const activeSrcRef = useRef('')
  const requestIdRef = useRef(0)

  const selectedTrack =
    SOUNDSCAPE_TRACKS.find((t) => t.id === prefs.trackId) ??
    SOUNDSCAPE_TRACKS[0]

  const prefsRef = useRef(prefs)
  useEffect(() => {
    prefsRef.current = prefs
    saveJSON(STORAGE_KEYS.soundscape, prefs)
  }, [prefs])

  // Sync live audio element settings without re-downloading source
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = prefs.volume
    audio.muted = prefs.muted
    audio.loop = prefs.loop
  }, [prefs.volume, prefs.muted, prefs.loop])

  // Create single Audio instance lazily and clean up on unmount
  const getAudioElement = useCallback(() => {
    if (audioRef.current) return audioRef.current

    const audio = new Audio()
    audio.preload = 'none'
    audio.volume = prefsRef.current.volume
    audio.muted = prefsRef.current.muted
    audio.loop = prefsRef.current.loop

    audio.addEventListener('playing', () => {
      setIsLoading(false)
      setIsPlaying(true)
      setErrorMessage('')
    })

    audio.addEventListener('pause', () => {
      setIsPlaying(false)
      setIsLoading(false)
    })

    audio.addEventListener('ended', () => {
      setIsPlaying(false)
      setIsLoading(false)
    })

    audio.addEventListener('error', () => {
      setIsPlaying(false)
      setIsLoading(false)
      setErrorMessage(
        `Unable to play ${activeSrcRef.current || 'this track'}. Ensure a valid audio file exists in public/audio/.`,
      )
    })

    audioRef.current = audio
    return audio
  }, [])

  useEffect(() => {
    return () => {
      requestIdRef.current += 1
      const audio = audioRef.current
      if (audio) {
        audio.pause()
        audio.removeAttribute('src')
        audio.load()
        audioRef.current = null
      }
    }
  }, [])

  const startTrack = useCallback(
    async (track) => {
      const requestId = ++requestIdRef.current
      if (audioRef.current) {
        audioRef.current.pause()
      }
      setIsLoading(true)
      setErrorMessage('')

      try {
        // Verify local audio asset exists on demand (avoids Vite HTML SPA fallback false-loads)
        const headResponse = await fetch(track.src, { method: 'HEAD' })
        if (requestId !== requestIdRef.current) return

        const contentType =
          headResponse.headers.get('content-type')?.toLowerCase() ?? ''
        const isHtmlFallback = contentType.includes('text/html')

        if (!headResponse.ok || isHtmlFallback) {
          audioRef.current?.pause()
          setIsPlaying(false)
          setIsLoading(false)
          setErrorMessage(
            `Audio file not found at public/audio/${track.filename}. Add a licensed CC0 or CC-BY file to enable playback.`,
          )
          return
        }

        const audio = getAudioElement()
        if (activeSrcRef.current !== track.src) {
          activeSrcRef.current = track.src
          audio.src = track.src
          audio.currentTime = 0
        }

        audio.volume = prefsRef.current.volume
        audio.muted = prefsRef.current.muted
        audio.loop = prefsRef.current.loop

        await audio.play()
      } catch {
        if (requestId !== requestIdRef.current) return
        setIsPlaying(false)
        setIsLoading(false)
        setErrorMessage(
          `Could not load public/audio/${track.filename}. Check that the file exists and its format is supported.`,
        )
      }
    },
    [getAudioElement],
  )

  const pause = useCallback(() => {
    requestIdRef.current += 1
    setIsLoading(false)
    if (audioRef.current) {
      audioRef.current.pause()
    }
    setIsPlaying(false)
  }, [])

  const togglePlay = useCallback(() => {
    if (isPlaying || isLoading) {
      pause()
      return
    }
    startTrack(selectedTrack)
  }, [isLoading, isPlaying, pause, selectedTrack, startTrack])

  const selectTrack = useCallback(
    (trackId) => {
      const nextTrack = SOUNDSCAPE_TRACKS.find((t) => t.id === trackId)
      if (!nextTrack) return

      setPrefs((prev) => ({ ...prev, trackId: nextTrack.id }))
      setErrorMessage('')

      if (isPlaying || isLoading) {
        startTrack(nextTrack)
      }
    },
    [isLoading, isPlaying, startTrack],
  )

  const setVolume = useCallback((nextVolume) => {
    const clamped = Math.min(1, Math.max(0, Number(nextVolume)))
    setPrefs((prev) => ({
      ...prev,
      volume: clamped,
      muted: clamped === 0 ? true : prev.muted && clamped > 0 ? false : prev.muted,
    }))
  }, [])

  const toggleMute = useCallback(() => {
    setPrefs((prev) => ({ ...prev, muted: !prev.muted }))
  }, [])

  const toggleLoop = useCallback(() => {
    setPrefs((prev) => ({ ...prev, loop: !prev.loop }))
  }, [])

  const clearError = useCallback(() => {
    setErrorMessage('')
  }, [])

  return {
    tracks: SOUNDSCAPE_TRACKS,
    selectedTrack,
    isPlaying,
    isLoading,
    volume: prefs.volume,
    muted: prefs.muted,
    loop: prefs.loop,
    errorMessage,
    togglePlay,
    pause,
    selectTrack,
    setVolume,
    toggleMute,
    toggleLoop,
    clearError,
  }
}
