import { APP_NAME } from '../../content'

// Mark: a sun lifting over a horizon, inside an ember-coloured tile.
export function Mark({ className = 'size-7' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="lumora-glow" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="var(--color-glow-coral)" />
          <stop offset="0.55" stopColor="var(--color-glow-rose)" />
          <stop offset="1" stopColor="var(--color-glow-magenta)" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#lumora-glow)" />
      <path d="M8 20a8 8 0 0 1 16 0Z" fill="#fff" />
      <rect x="6" y="22.5" width="20" height="2.6" rx="1.3" fill="#fff" />
    </svg>
  )
}

// Hand-drawn geometric wordmark, so the name stays crisp and identical on every machine.
export function Wordmark({ className = 'h-3.5' }) {
  return (
    <svg viewBox="0 0 132 20" className={className} role="img" aria-label={APP_NAME}
      fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M2 2v16h11" />
      <path d="M21 2v9.5a6.5 6.5 0 0 0 13 0V2" />
      <path d="M43 18V2l8 10 8-10v16" />
      <circle cx="76" cy="10" r="8" />
      <path d="M93 18V2h7a4.75 4.75 0 0 1 0 9.5h-7M101 11.5l5 6.5" />
      <path d="M114 18l8-16 8 16M118 12.5h8" />
    </svg>
  )
}
