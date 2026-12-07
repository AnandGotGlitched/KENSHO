import { useId } from 'react'

export function KenshoLogo({ showTagline = false, compact = false }) {
  const gradId = useId()
  return (
    <div className={`kensho-brand ${compact ? 'kensho-brand--compact' : ''}`}>
      <div className="kensho-mark" aria-hidden="true">
        <svg viewBox="0 0 48 48" fill="none" className="kensho-mark__svg">
          <circle
            cx="24"
            cy="24"
            r="20"
            stroke={`url(#${gradId})`}
            strokeWidth="2"
          />
          <path
            d="M24 6.5L31.5 19L24 16.5L16.5 19L24 6.5Z"
            fill="var(--accent-primary)"
          />
          <path
            d="M41.5 24L29 31.5L31.5 24L29 16.5L41.5 24Z"
            fill="var(--accent-secondary)"
          />
          <path
            d="M24 41.5L16.5 29L24 31.5L31.5 29L24 41.5Z"
            fill="var(--accent-primary)"
            fillOpacity="0.82"
          />
          <path
            d="M6.5 24L19 16.5L16.5 24L19 31.5L6.5 24Z"
            fill="var(--accent-secondary)"
            fillOpacity="0.82"
          />
          <circle
            cx="24"
            cy="24"
            r="4.5"
            fill="var(--bg-canvas)"
            stroke="var(--text-primary)"
            strokeWidth="1.75"
          />
          <defs>
            <linearGradient
              id={gradId}
              x1="6"
              y1="6"
              x2="42"
              y2="42"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="var(--accent-primary)" />
              <stop offset="1" stopColor="var(--accent-secondary)" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <div className="kensho-brand__text">
        <span className="kensho-brand__name">KENSHŌ</span>
        {showTagline && (
          <span className="kensho-brand__tagline">
            Own your time. Find your focus.
          </span>
        )}
      </div>
    </div>
  )
}
