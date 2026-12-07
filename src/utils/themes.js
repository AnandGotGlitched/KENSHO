export const THEME_STORAGE_KEY = 'kensho_theme_v1'
export const DEFAULT_ATMOSPHERE_ID = 'kensho'

export const ATMOSPHERES = [
  {
    id: 'kensho',
    name: 'KENSHŌ Default',
    tagline: 'Original obsidian',
    description:
      'Signature deep obsidian surfaces paired with electric violet and calm cyan.',
    swatches: ['#09090F', '#13131D', '#8B5CF6', '#22D3EE'],
  },
  {
    id: 'neon-tokyo',
    name: 'Neon Tokyo',
    tagline: 'Cyberpunk nocturnal',
    description:
      'Near-black midnight glass with high-voltage violet, neon cyan, and crisp edge glow.',
    swatches: ['#05050B', '#0E0F1B', '#A855F7', '#00F0FF'],
  },
  {
    id: 'noir-cinema',
    name: 'Noir Cinema',
    tagline: 'Thriller monochrome',
    description:
      'Deep charcoal frames, stark monochrome typography, and sharp crimson accents.',
    swatches: ['#0B0B0D', '#151519', '#DC2626', '#D4D4D8'],
  },
  {
    id: 'dreamscape',
    name: 'Dreamscape',
    tagline: 'Pastel serenity',
    description:
      'Muted moss, soft sage, and warm cream pastels drifting in gentle ambient light.',
    swatches: ['#0B110E', '#141F1A', '#7CC69B', '#F5D5B8'],
  },
  {
    id: 'orbital',
    name: 'Orbital',
    tagline: 'Deep space telemetry',
    description:
      'Midnight navy depths accented by electric cobalt blue and cool orbital silver.',
    swatches: ['#050914', '#0D162B', '#3B82F6', '#CBD5E1'],
  },
  {
    id: 'dark-academia',
    name: 'Dark Academia',
    tagline: 'Editorial archive',
    description:
      'Warm espresso study surfaces with antique gold highlights and aged parchment tones.',
    swatches: ['#110D0A', '#1C1611', '#C9A255', '#E6D5B8'],
  },
]

const VALID_IDS = new Set(ATMOSPHERES.map((theme) => theme.id))

export function loadSavedAtmosphere() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (saved && VALID_IDS.has(saved)) {
      return saved
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_ATMOSPHERE_ID
}

export function saveAtmosphere(themeId) {
  try {
    if (VALID_IDS.has(themeId)) {
      window.localStorage.setItem(THEME_STORAGE_KEY, themeId)
    }
  } catch {
    // Ignore storage write errors
  }
}

export function applyAtmosphereToDocument(themeId) {
  const safeId = VALID_IDS.has(themeId) ? themeId : DEFAULT_ATMOSPHERE_ID
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.atmosphere = safeId
  }
  return safeId
}
