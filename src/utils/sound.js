export function playCompletionChime(mode = 'focus') {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return

    const ctx = new AudioCtx()
    const now = ctx.currentTime
    const notes = mode === 'focus' ? [523.25, 659.25, 783.99] : [440, 554.37]

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + idx * 0.14)

      gain.gain.setValueAtTime(0.0001, now + idx * 0.14)
      gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.14 + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.55)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(now + idx * 0.14)
      osc.stop(now + idx * 0.14 + 0.6)
    })

    window.setTimeout(() => {
      ctx.close().catch(() => {})
    }, 1500)
  } catch {
    // Ignore audio playback issues if browser restricts autoplay
  }
}
